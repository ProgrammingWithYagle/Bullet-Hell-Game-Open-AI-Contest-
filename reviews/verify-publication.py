"""Read a published review on disk, including its original Windows receipts."""
import argparse
from hashlib import sha256
from io import BytesIO
import json
from pathlib import Path, PurePosixPath
from zipfile import ZipFile


def require(ok, message):
    if not ok:
        raise ValueError(message)


def digest(data):
    return sha256(data).hexdigest()


def load_files(root):
    base = (root / "reviews").resolve(strict=True)

    def read(name):
        path = PurePosixPath(name)
        require(not path.is_absolute() and path.parts[:1] == ("reviews",)
                and ".." not in path.parts and "\\" not in name and ":" not in name, name)
        file = root / path
        require(file.resolve(strict=True).is_relative_to(base) and not file.is_symlink(), name)
        return file.read_bytes()

    return read


def verify(scope, read):
    """Validate both original manifests, the stored representations and both receipt ZIPs."""
    def local(name):
        return read(scope + "/" + name)

    portable = json.loads(local("portable-receipts.json"))
    require(portable["scope"] == scope and portable["version"] == 1, "wrong scope or version")
    raw = local("captured-receipts.zip")
    require(digest(raw) == portable["captureArchiveSha256"], "capture archive mismatch")
    forms = {row["path"]: row for row in portable["windowsFiles"]}
    require(len(forms) == len(portable["windowsFiles"]), "duplicate path")
    with ZipFile(BytesIO(raw)) as captures:
        require(sorted(captures.namelist()) == sorted(forms), "unexpected capture members")
        captured = {p: captures.read(p) for p in forms}

    files, members = set(), 0
    for phase, filename in [("source", "local-evidence-bindings.json"),
                            ("publication", "publication-byte-bindings.json")]:
        manifest = local(filename)
        require(digest(manifest) == portable["manifests"][filename], filename)
        binding = json.loads(manifest)
        require(binding["passed"] and binding["protocol"] == portable["protocol"], filename)
        if phase == "publication":
            require(binding["sourceCommit"] == portable["sourceCommit"], "source mismatch")
        for row in binding["files"]:
            path = scope + "/" + row["name"] if phase == "source" else row["path"]
            require(path not in files, "duplicate binding " + path)
            files.add(path)
            data = read(path)
            if path in forms:
                original = captured[path]
                require(phase == "publication" and path.endswith(".json"), path)
                published = original.replace(b"\r\n", b"\n")
                require(digest(original) == forms[path]["capturedSha256"], path)
                require(published != original and digest(published) == forms[path]["publishedSha256"], path)
                require(data == original or data == published, "unexpected representation " + path)
                data = original
            require(digest(data) == row["sha256"], "wrong capture digest " + path)

        index_name = phase + "-receipt-index.json"
        require(scope + "/" + index_name in files, index_name)
        index = json.loads(local(index_name))
        require(scope + "/" + index["file"] in files, index["file"])
        blob = local(index["file"])
        require(len(blob) == index["bytes"] and digest(blob) == index["sha256"], index["file"])
        with ZipFile(BytesIO(blob)) as archive:
            records = index["members"]
            require(len(records) == binding["archivedReceipts"], index_name)
            require(json.loads(archive.read("byte-index.json")) == records, index_name)
            expected = {item["path"] for item in records} | {"byte-index.json"}
            require(len(expected) == len(records) + 1 and sorted(archive.namelist()) == sorted(expected),
                    "unexpected or repeated member in " + index_name)
            for item in records:
                contents = archive.read(item["path"])
                require(len(contents) == item["bytes"] and digest(contents) == item["sha256"], item["path"])
                members += 1
    require(set(forms) <= files, "unbound Windows receipt")
    return dict(source=portable["sourceCommit"], files=len(files), archiveMembers=members,
                preservedCaptures=len(captured))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("scope", help="review directory relative to the repository root")
    args = parser.parse_args()
    print(json.dumps(verify(args.scope, load_files(Path(__file__).resolve().parents[1]))))
