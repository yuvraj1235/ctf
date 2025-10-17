#!/usr/bin/env python3
"""
attacker_relay.py

Simulated attacker-side listener. Run this to observe "relayed" flags.
Listens on ws://0.0.0.0:9001 and prints incoming messages.
"""
import asyncio
import websockets
import json

PORT = 9001

async def handler(ws, path):
    print(f"[attacker] connection from {ws.remote_address} path={path}")
    try:
        async for msg in ws:
            try:
                data = json.loads(msg)
            except:
                data = msg
            print("[attacker] received:", data)
    except websockets.ConnectionClosed:
        print("[attacker] connection closed")

async def main():
    print(f"[attacker] listening on ws://0.0.0.0:{PORT}")
    async with websockets.serve(handler, "0.0.0.0", PORT):
        await asyncio.Future()

if __name__ == '__main__':
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        print("bye")
