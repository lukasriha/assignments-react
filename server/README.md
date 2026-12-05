# API Server

To run backend server:

```shell
pnpm install
pnpm dev
```

To check API, see documentation of `json-server`. The implemented resource is `/items`.

Custom endpoints:

- `POST /items/:id/done`: marks the item as done (sets `isDone` to `true` and `finishedAt` to the current time in epoch ms) and returns the updated item. Responds `404` if the item doesn't exist.
To see shape of object returned/expected by API, check `db.json` file.
