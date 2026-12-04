> - `agent-browser` and its browser are installed in the sandbox: run it with `exec`; don't run
>   `agent-browser install`. Point it at the preview dev server: `exec "agent-browser open http://127.0.0.1:$PORT/about"`.
> - For a quick look, the `screenshot` tool is simpler: it returns the image directly.
> - Keep screenshots out of the repo (use /tmp), and `agent-browser close` when done.
