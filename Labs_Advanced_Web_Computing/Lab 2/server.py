from aiohttp import web
import asyncio
import json
import time

counter = 0


def make_update():
    global counter
    counter += 1

    return {
        "value": 20 + (counter % 10),
        "update_id": counter,
        "server_time_ms": int(time.time() * 1000),
    }


async def sensor_generator(app):
    while True:
        await asyncio.sleep(1)

        update = make_update()
        app["state"]["latest_update"] = update

        for queue in list(app["sse_clients"]):
            try:
                queue.put_nowait(update)
            except asyncio.QueueFull:
                pass

        for queue in list(app["ws_clients"]):
            try:
                queue.put_nowait(update)
            except asyncio.QueueFull:
                pass


async def startup(app):
    app["state"] = {"latest_update": make_update()}
    app["sse_clients"] = set()
    app["ws_clients"] = set()
    app["sensor_task"] = asyncio.create_task(sensor_generator(app))


async def cleanup(app):
    app["sensor_task"].cancel()

    try:
        await app["sensor_task"]
    except asyncio.CancelledError:
        pass


async def index(request):
    return web.FileResponse("index.html")


async def client_js(request):
    return web.FileResponse("client.js")


async def poll(request):
    return web.json_response(request.app["state"]["latest_update"])


async def sse(request):
    app = request.app

    response = web.StreamResponse(
        status=200,
        headers={
            "Content-Type": "text/event-stream",
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
        },
    )

    await response.prepare(request)

    queue = asyncio.Queue(maxsize=20)
    app["sse_clients"].add(queue)

    try:
        for _ in range(10):
            update = await queue.get()
            message = f"data: {json.dumps(update)}\n\n"
            await response.write(message.encode("utf-8"))

    except (ConnectionResetError, asyncio.CancelledError):
        pass

    finally:
        app["sse_clients"].discard(queue)

    return response


async def websocket(request):
    app = request.app

    ws = web.WebSocketResponse()
    await ws.prepare(request)

    queue = asyncio.Queue(maxsize=20)
    app["ws_clients"].add(queue)

    try:
        for _ in range(10):
            update = await queue.get()
            await ws.send_json(update)

    except (ConnectionResetError, asyncio.CancelledError):
        pass

    finally:
        app["ws_clients"].discard(queue)
        await ws.close()

    return ws


app = web.Application()

app.router.add_get("/", index)
app.router.add_get("/client.js", client_js)
app.router.add_get("/api/poll", poll)
app.router.add_get("/events", sse)
app.router.add_get("/ws", websocket)

app.on_startup.append(startup)
app.on_cleanup.append(cleanup)


if __name__ == "__main__":
    print("Lab 2 server running at http://localhost:8000")
    web.run_app(app, host="127.0.0.1", port=8000)
