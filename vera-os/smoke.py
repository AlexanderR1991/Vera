"""Boot the ISO itself twice with no virtual disk, network or host shares."""
import os
from pathlib import Path
import selectors
import shutil
import subprocess
import sys
import tempfile
import time

out = Path(sys.argv[1] if len(sys.argv) > 1 else Path(__file__).parent / "out").resolve()
image = out / "Vera-OS-live.iso"
release = (out / "kernel.txt").read_text().strip()
subprocess.run(["sha256sum", "--check", "SHA256SUMS"], cwd=out, check=True)

def boot(mode):
    with tempfile.TemporaryDirectory() as work:
        cmd = ["qemu-system-x86_64", "-machine", "q35,accel=tcg", "-cpu", "max",
               "-m", "768", "-boot", "order=d", "-nic", "none", "-display", "none",
               "-monitor", "none", "-serial", "stdio", "-no-reboot", "-cdrom", str(image)]
        if mode == "uefi":
            firmware = Path("/usr/share/OVMF")
            shutil.copyfile(firmware / "OVMF_VARS_4M.fd", Path(work) / "vars.fd")
            cmd += ["-drive", f"if=pflash,unit=0,format=raw,readonly=on,file={firmware}/OVMF_CODE_4M.fd",
                    "-drive", "if=pflash,unit=1,format=raw,file=vars.fd"]
        log = bytearray()
        with subprocess.Popen(cmd, cwd=work, stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                              stderr=subprocess.STDOUT, bufsize=0) as vm, selectors.DefaultSelector() as sel:
            sel.register(vm.stdout, selectors.EVENT_READ)
            def expect(marker, wait=25):
                start = len(log)
                deadline = time.monotonic() + wait
                while marker.encode() not in log[start:]:
                    if time.monotonic() >= deadline:
                        raise TimeoutError(marker)
                    if sel.select(1):
                        part = os.read(vm.stdout.fileno(), 4096)
                        if not part:
                            raise RuntimeError(f"VM ended before {marker}")
                        log.extend(part)
                print(mode, marker, flush=True)
            try:
                expect(f"VERA_READY {mode} {release}", 140)
                for key, marker in [("36","VERA_ORBIT step=36 reached=100 cycles=12"),
                                    ("37","VERA_ORBIT step=37 reached=1200 cycles=1"),
                                    ("p","auto_reboot = false"), ("0","VERA_HALT")]:
                    vm.stdin.write((key+"\r").encode())
                    expect(marker)
                if vm.wait(timeout=25) != 0:
                    raise RuntimeError("QEMU exit status")
            finally:
                if vm.poll() is None:
                    vm.kill()
                (out / f"{mode}.log").write_bytes(log)

for mode in ("bios", "uefi"):
    boot(mode)
