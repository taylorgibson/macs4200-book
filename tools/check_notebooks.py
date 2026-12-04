"""
Run every notebook in the book from top to bottom and report the cells that fail.

The site does not execute notebooks when it builds, so stored outputs can hide code
that no longer runs on current Python or current libraries. Run this before each
term (and before merging changes to code cells):

    python tools/check_notebooks.py                 # every notebook in myst.yml
    python tools/check_notebooks.py chapters/10     # only notebooks under a folder

Each notebook runs in its own folder (so relative paths and `sys.path.insert(0,
'../../')` work), with a non-interactive matplotlib backend. IPython magics such as
`%matplotlib inline` are skipped, and so are cells that call `input()` (they wait for
a reader to type). A cell that runs longer than CELL_TIMEOUT seconds counts as failing. Cells that show an
error on purpose should carry the standard `raises-exception` tag; their errors are expected.
It needs the packages in requirements.txt, and the private chapters/toolkit_solutions.py
(the functions students write; it is git-ignored and kept outside the public repo). Without it,
cells that call those functions fail with a NotImplementedError.
"""
import contextlib, io, json, os, re, signal, sys, traceback

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

CELL_TIMEOUT = 120


class NeedsInput(Exception):
    pass


class TimedOut(Exception):
    pass


def no_input(*args):
    raise NeedsInput


def on_alarm(signum, frame):
    raise TimedOut


ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def notebooks(prefix=""):
    toc = open(os.path.join(ROOT, "myst.yml"), encoding="utf-8").read()
    for path in re.findall(r"file:\s*(\S+\.ipynb)", toc):
        if path.startswith(prefix):
            yield path


def run(path):
    nb = json.load(open(os.path.join(ROOT, path), encoding="utf-8"))
    folder = os.path.dirname(os.path.join(ROOT, path))
    namespace = {"__name__": "__main__", "input": no_input}
    failures, skipped = [], []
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
            signal.signal(signal.SIGALRM, on_alarm)
            signal.alarm(CELL_TIMEOUT)
            try:
                with contextlib.redirect_stdout(io.StringIO()):
                    exec(compile(source, f"{path}[{index}]", "exec"), namespace)
            except NeedsInput:
                skipped.append(index)
            except TimedOut:
                failures.append((index, f"took longer than {CELL_TIMEOUT} seconds"))
            except Exception as error:
                if "raises-exception" in cell.get("metadata", {}).get("tags", []):
                    continue
                failures.append((index, f"{type(error).__name__}: {error}"))
            finally:
                signal.alarm(0)
    finally:
        os.chdir(cwd)
        sys.path.remove(folder)
        plt.close("all")
    return failures, skipped


def main():
    prefix = sys.argv[1] if len(sys.argv) > 1 else ""
    total = 0
    for path in notebooks(prefix):
        failures, skipped = run(path)
        total += len(failures)
        status = "ok" if not failures else f"{len(failures)} failing cell(s)"
        note = f"  (skipped input() cells: {skipped})" if skipped else ""
        print(f"{status:>20}  {path}{note}", flush=True)
        for index, message in failures:
            print(f"{'':>20}    cell {index}: {message[:200]}")
    print(f"\n{total} failing cell(s) in total")
    return 1 if total else 0


if __name__ == "__main__":
    sys.exit(main())
