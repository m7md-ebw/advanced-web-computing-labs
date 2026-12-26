from aiohttp import web, WSMsgType
import asyncio
import json
import time

import psutil

state = {"latest": None, "failure_mode": False, "counter": 0, "sse": set(), "ws": set()}


def read_cpu_temperature():
    """Read a real CPU temperature when LibreHardwareMonitor exposes WMI data."""
    try:
        import wmi
        for namespace in (r"root\LibreHardwareMonitor", r"root\OpenHardwareMonitor"):
            try:
                monitor = wmi.WMI(namespace=namespace)
                readings = []
                for sensor in monitor.Sensor():
                    if sensor.SensorType != "Temperature":
                        continue
                    name = (sensor.Name or "").lower()
                    identifier = (getattr(sensor, "Identifier", "") or "").lower()
                    if "cpu" in name or "/cpu" in identifier or "cpu package" in name:
                        value = float(sensor.Value)
                        if 0 < value < 120:
                            readings.append((name, value))
                if readings:
                    package = [value for name, value in readings if "package" in name]
                    return round(package[0] if package else max(value for _, value in readings), 1)
            except Exception:
                continue
    except ImportError:
        pass
    return None


def make_update():
    state["counter"] += 1
    return {
        "update_id": state["counter"],
        "temperature": read_cpu_temperature(),
        "load": round(psutil.cpu_percent(interval=None), 1),
        "memory": round(psutil.virtual_memory().percent, 1),
        "server_time_ms": int(time.time() * 1000),
    }


async def sensor_loop(app):
    while True:
        await asyncio.sleep(1)
        update = make_update()
        state["latest"] = update
        if state["failure_mode"]:
            continue
        for queue in list(state["sse"]):
            try: queue.put_nowait(update)
            except asyncio.QueueFull: pass
        for queue in list(state["ws"]):
            try: queue.put_nowait(update)
            except asyncio.QueueFull: pass


async def startup(app):
    psutil.cpu_percent(interval=None)
    state["latest"] = make_update()
    app["sensor_task"] = asyncio.create_task(sensor_loop(app))


async def cleanup(app):
    app["sensor_task"].cancel()
    try: await app["sensor_task"]
    except asyncio.CancelledError: pass


async def index(_):
    return web.FileResponse('index.html')


async def poll(_):
    if state['failure_mode']:
        raise web.HTTPServiceUnavailable(text=json.dumps({"error": "Simulated monitoring service outage"}), content_type='application/json')
    return web.json_response(state['latest'])


async def sse(request):
    response = web.StreamResponse(headers={"Content-Type": "text/event-stream", "Cache-Control": "no-cache", "Connection": "keep-alive"})
    await response.prepare(request)
    queue = asyncio.Queue(maxsize=10)
    state['sse'].add(queue)
    try:
        while True:
            if state['failure_mode']:
                await response.write(b'event: outage\ndata: {"message":"simulated outage"}\n\n')
                await asyncio.sleep(1)
                continue
            update = await queue.get()
            await response.write(f"data: {json.dumps(update)}\n\n".encode())
    except (ConnectionResetError, asyncio.CancelledError):
        pass
    finally:
        state['sse'].discard(queue)
    return response


async def websocket(request):
    ws = web.WebSocketResponse(heartbeat=20)
    await ws.prepare(request)
    queue = asyncio.Queue(maxsize=10)
    state['ws'].add(queue)
    try:
        while not ws.closed:
            if state['failure_mode']:
                await ws.send_json({"type": "outage"})
                await asyncio.sleep(1)
                continue
            try:
                update = await asyncio.wait_for(queue.get(), timeout=2)
                await ws.send_json({"type": "update", **update})
            except asyncio.TimeoutError:
                await ws.send_json({"type": "heartbeat"})
    except (ConnectionResetError, asyncio.CancelledError):
        pass
    finally:
        state['ws'].discard(queue)
    return ws


async def set_failure(request):
    data = await request.json()
    state['failure_mode'] = bool(data.get('enabled'))
    return web.json_response({"failure_mode": state['failure_mode']})


async def status(_):
    return web.json_response({"failure_mode": state['failure_mode'], "clients_sse": len(state['sse']), "clients_ws": len(state['ws'])})


async def asset(request):
    name = request.match_info['name']
    if name not in ('lodash.min.js', 'grayscale.wasm'):
        raise web.HTTPNotFound()
    path = f"assets/{name}"
    content_type = 'application/wasm' if name.endswith('.wasm') else 'application/javascript'
    return web.FileResponse(path, headers={"Content-Type": content_type, "Cache-Control": "public, max-age=3600"})


app = web.Application()
app.router.add_get('/', index)
app.router.add_get('/api/poll', poll)
app.router.add_get('/events', sse)
app.router.add_get('/ws', websocket)
app.router.add_post('/api/failure', set_failure)
app.router.add_get('/api/status', status)
app.router.add_get('/assets/{name}', asset)
app.router.add_static('/static/', 'static', show_index=False)
app.on_startup.append(startup)
app.on_cleanup.append(cleanup)

if __name__ == '__main__':
    print('Integrated dashboard: http://localhost:8000')
    web.run_app(app, host='127.0.0.1', port=8000)
