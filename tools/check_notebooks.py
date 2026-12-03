"""
Run every notebook in the book from top to bottom and report the cells that fail.

The site does not execute notebooks when it builds, so stored outputs can hide code
that no longer runs on current Python or current libraries. Run this before each
term (and before merging changes to code cells):

    python tools/check_notebooks.py                 # every notebook in myst.yml
    python tools/check_notebooks.py chapters/10     # only notebooks under a folder

Each notebook runs in its own folder (so relative paths and `sys.path.insert(0,
'../../')` work), with a non-interactive matplotlib backend. IPython magics such as
`%matplotlib inline` are skipped. It needs the packages in requirements.txt.
"""
import contextlib, io, json, os, re, sys, traceback

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def notebooks(prefix=""):
    toc = open(os.path.join(ROOT, "myst.yml"), encoding="utf-8").read()
    for path in re.findall(r"file:\s*(\S+\.ipynb)", toc):
        if path.startswith(prefix):
            yield path


def run(path):
    nb = json.load(open(os.path.join(ROOT, path), encoding="utf-8"))
    folder = os.path.dirname(os.path.join(ROOT, path))
    namespace = {"__name__": "__main__"}
    failures = []
    cwd = os.getcwd()
    os.chdir(folder)
    sys.path.insert(0, folder)
    try:
        for index, cell in enumerate(nb["cells"]):
            if cell["cell_type"] != "code":
                continue
            source = "".join(cell["source"])
            source = "\n".join("pass  # " + line if line.lstrip().startswith(("%", "!")) else line
                               for line in source.split("\n"))
            try:
                with contextlib.redirect_stdout(io.StringIO()):
                    exec(compile(source, f"{path}[{index}]", "exec"), namespace)
            except Exception as error:
                failures.append((index, f"{type(error).__name__}: {error}"))
    finally:
        os.chdir(cwd)
        sys.path.remove(folder)
        plt.close("all")
    return failures


def main():
    prefix = sys.argv[1] if len(sys.argv) > 1 else ""
    total = 0
    for path in notebooks(prefix):
        failures = run(path)
        total += len(failures)
        status = "ok" if not failures else f"{len(failures)} failing cell(s)"
        print(f"{status:>20}  {path}")
        for index, message in failures:
            print(f"{'':>20}    cell {index}: {message[:200]}")
    print(f"\n{total} failing cell(s) in total")
    return 1 if total else 0


if __name__ == "__main__":
    sys.exit(main())
