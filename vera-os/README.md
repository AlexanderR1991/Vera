# Vera OS · Live 0.1

Erster Startversuch für x86-64 in einer leeren VM. GRUB lädt einen Ubuntu-Kernel und ein kleines RAM-Dateisystem mit BusyBox und unserer eigenen Konsole. Die Befehle 36 und 37 berechnen die Wege durch 1.200 Punkte. Mit p liest du das Profil, mit i die laufende Kernelversion, mit 0 schaltest du die VM aus. Die Konsole bindet kein Laufwerk ein und richtet kein Netzwerk ein. Änderungen im RAM gehen beim Ausschalten verloren.

Dieser Versuch ist getrennt vom Entwurf für einen Fedora-Atomic-Desktop. Kein Installer, keine grafische Sitzung, keine Hardware- oder Secure-Boot-Freigabe. Ausschließlich in einer VM ohne Festplatte ausprobieren.

## Build and verify

Use a fresh Ubuntu 24.04 amd64 VM with its standard authenticated package sources. Run from the repository root. Only dependency installation needs administrator privileges.

```sh
sudo apt-get update
sudo apt-get install -y --no-install-recommends grub-pc-bin grub-efi-amd64-bin grub-common grub2-common xorriso mtools cpio fakeroot qemu-system-x86 seabios ovmf python3
bash vera-os/build.sh
python3 vera-os/smoke.py
```

The build resolves the current kernel and BusyBox via APT. See `vera-os/out/packages.txt` for the exact inputs of a run. It is not a byte-reproducible build. The test checks the local ISO digest, boots from that ISO under SeaBIOS and OVMF, checks the kernel version and firmware, sends both orbit commands and a profile query over serial, then requests power-off. A timeout fails the test.

```sh
qemu-system-x86_64 -machine q35,accel=tcg -cpu max -m 768 -nic none -boot order=d -cdrom vera-os/out/Vera-OS-live.iso -monitor none -display none -serial stdio -no-reboot
```

The original scripts follow the repository's software licence. Linux, GRUB and BusyBox retain their own licences. This source experiment does not redistribute their binaries. Before releasing an image, collect corresponding source, licences and notices for the exact components and review the release separately.

[Linux initramfs](https://docs.kernel.org/filesystems/ramfs-rootfs-initramfs.html) · [GRUB](https://manpages.ubuntu.com/manpages/noble/man1/grub-mkrescue.1.html) · [QEMU](https://www.qemu.org/docs/master/system/invocation.html)
