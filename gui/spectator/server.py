import asyncio
from http import server
import logging
import logging.config
import os
from pathlib import Path
import sys
import webbrowser

champion_path = Path(os.environ["CHAMPION_PATH"])
sys.path.append(str(champion_path / "site-packages"))

from aiohttp import WSCloseCode, WSMsgType, web
from aiohttp.web_request import BaseRequest

# Path to the built frontend, will be exposed on /
STATIC_FOLDER_PATH = champion_path / "public"
# Time to wait for the browser to connect
WAIT_FOR_WS_TIMEOUT = 30
LOG_LEVEL = logging.DEBUG


logging.config.dictConfig(
    {
        "version": 1,
        "formatters": {
            "fmt": {
                # stechec2-style logging
                "style": "{",
                "format": "[\033[1;36mspectator\033[0m][{levelname}] {name}: {message}",
            }
        },
        "handlers": {
            "console": {
                "class": "logging.StreamHandler",
                "formatter": "fmt",
                "stream": "ext://sys.stderr",
            }
        },
        "loggers": {
            "champion": {"level": LOG_LEVEL, "handlers": ["console"]},
            "server": {"level": LOG_LEVEL, "handlers": ["console"]},
            "ws": {"level": LOG_LEVEL, "handlers": ["console"]},
            "aiohttp": {"level": logging.WARNING, "handlers": ["console"]},
        },
    }
)
server_log = logging.getLogger("server")
ws_log = logging.getLogger("ws")
spectator_log = logging.getLogger("champion")

routes = web.RouteTableDef()
ws = web.WebSocketResponse()
turns = 0
spectator_future = asyncio.get_event_loop().create_future()


# simple redirect from / to /index.html (aiohttp's static server doesn't redirect to index.html)
@routes.get("")
async def root_handler(request: BaseRequest):
    return web.HTTPFound("/index.html")


# this is where the websocket connection happens
@routes.get("/spectator")
async def spectator_ws(request: BaseRequest):
    global spectator_future, turns  # allows re-creating a new future when done, and edit turns

    if ws.prepared and not ws.closed:
        ws_log.error("A client attempted WS connection when there is an active connection")
        raise web.HTTPConflict(reason="There can only be one WS connection.")

    await ws.prepare(request)
    ws_log.info("Frontend connected!")

    # infinite loop that will read any incoming message
    # if the loop breaks, the websocket connection dies
    async for msg in ws:
        if msg.type == WSMsgType.CLOSE:
            ws_log.info("Received close from frontend, ending session...")
            await ws.close()
            break
        if msg.type != WSMsgType.TEXT:
            ws_log.warning(f"Unknown message: {msg.data}")
            continue

        try:
            data = msg.json()
            op: int = data["op"]
        except Exception as e:
            ws_log.error("Error while reading message", exc_info=True)
            await ws.send_json({"error": str(e)})
            continue

        # next turn
        if op == 1:
            ws_log.debug("Received op=1, proceeding to next turn")
            if t := data.get("data", {}).get("turns", None):
                # multiply turn count by 2, as the spectator gets called twice per turn
                turns = float("inf") if t == -1 else t
            else:
                turns += 1
            spectator_future.set_result(True)
            spectator_future = asyncio.get_event_loop().create_future()
        # pause
        elif op == 2:
            ws_log.debug("Received op=2, pausing the spectator")
            turns = 0
        else:
            ws_log.warning(f"Unknown opcode received: {op}")
            await ws.send_json({"error": "Unknown opcode"})

    return ws


# map anything else to the frontend
routes.static("/", STATIC_FOLDER_PATH)

app = web.Application()
app.router.add_routes(routes)
runner = web.AppRunner(app)


async def start_server():
    async def wait_for_connection(delta: float = 0.1):
        while True:
            if ws.prepared:
                return
            await asyncio.sleep(delta)

    # https://docs.aiohttp.org/en/stable/web_advanced.html#application-runners
    await runner.setup()
    site = web.TCPSite(runner, "localhost", 0)
    await site.start()

    port = runner.addresses[0][1]
    url = f"http://localhost:{port}/"
    server_log.info(f"Opening website on {url}")

    if not webbrowser.open(url + "public/pages/spectator.html"):
        server_log.warning(f"Failed to open a web browser automatically. Please open {url}")

    # block until the websocket connects
    server_log.info(f"Waiting for website... ({WAIT_FOR_WS_TIMEOUT}s)")
    await asyncio.wait_for(wait_for_connection(), timeout=WAIT_FOR_WS_TIMEOUT)


async def stop_server():
    await ws.close(code=WSCloseCode.GOING_AWAY, message=b"Game finished")
    await runner.cleanup()


async def next_turn(data: str):
    if not ws.prepared:
        server_log.error("WebSockets server not started!")
        return
    await ws.send_str(data)
    await wait_for_unlock()


async def wait_for_unlock():
    global turns
    await asyncio.sleep(0)
    if turns > 0:
        turns -= 1
        spectator_log.debug(f"Consuming one turn, {turns} turns left to play")
        return
    spectator_log.debug("No more turns, blocking until next request")
    await spectator_future
    await wait_for_unlock()
