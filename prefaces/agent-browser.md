> - `agent-browser` and its browser are installed in the sandbox: run it with `exec`; don't run
>   `agent-browser install`. Point it at the preview (`http://127.0.0.1:$PORT/...`) or any external URL.
> - For a quick look at the app's preview, the `screenshot` tool is simpler: it returns the image directly.
> - To view a screenshot taken with `agent-browser`, save it as `~/.propello/shots/<appId>-view_<name>.png` (using the
>   real app id) and open that same path with `read_file`. Keep images ≤ 3,000 px on a side (for long pages, scroll
>   instead of `--full`). Files expire after a day; keep screenshots out of the repo and run `agent-browser close` when
>   done.
