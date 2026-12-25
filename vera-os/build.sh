#!/usr/bin/env bash
# SPDX-License-Identifier: MIT
# Use a fresh Ubuntu 24.04 amd64 environment. No root build step.
set -euo pipefail
export LC_ALL=C
here=$(cd -- "$(dirname -- "$0")" && pwd)
out=$(realpath -m "${1:-$here/out}")
mkdir -p "$out"
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
cd "$tmp"
image=$(apt-cache depends linux-image-virtual |
  awk '$1=="Depends:" && $2 ~ /^linux-image-[0-9].*-generic$/ && !seen++ {print $2}')
[[ "$image" =~ ^linux-image-[0-9].*-generic$ ]]
kernel=${image#linux-image-}
apt-get download "$image" busybox-static
mkdir -p payload root/{dev,sys,proc,bin,run,etc,tmp} iso/boot/grub
for deb in *.deb; do
  dpkg-deb -x "$deb" payload
  dpkg-deb -f "$deb" Package Version Source
done > "$out/packages.txt"
sha256sum *.deb >> "$out/packages.txt"
printf '%s\n' "$kernel" > "$out/kernel.txt"
install -m 644 "payload/boot/vmlinuz-$kernel" iso/boot/vmlinuz
install -m 755 "$(find payload -type f -name busybox -print -quit)" root/bin/busybox
ln -s busybox root/bin/sh
install -m 755 "$here/init" root/init
install -m 644 "$here/vera.toml" root/etc/vera.toml
root/bin/busybox sh -n root/init
for cmd in mount hostname cat poweroff head uname sleep; do
  root/bin/busybox --list | grep -Fx "$cmd" >/dev/null
done
(
  cd root
  fakeroot -- bash -euo pipefail -c '
    mknod -m 600 dev/console c 5 1
    mknod -m 666 dev/null c 1 3
    find . -print0 | sort -z | cpio --null -o -H newc --owner=0:0
  ' | gzip -n > ../iso/boot/initrd.gz
)
cat > iso/boot/grub/grub.cfg <<'GRUB'
set timeout=1
set default=0
menuentry "Vera OS | Live 0.1 x86_64 | RAM only" {
    linux /boot/vmlinuz console=tty0 console=ttyS0,115200n8 quiet rdinit=/init panic=5
    initrd /boot/initrd.gz
}
GRUB
grub-mkrescue -o "$tmp/Vera-OS-live.iso" iso
install -m 644 "$tmp/Vera-OS-live.iso" "$out/Vera-OS-live.iso"
(cd "$out" && sha256sum Vera-OS-live.iso > SHA256SUMS && cat SHA256SUMS)
