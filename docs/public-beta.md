# Try the Elaris public beta

[Download Elaris](https://www.elarisbrowser.com/downloads) and choose the **Public beta** build for your computer. You don't need an invitation. Expect some bugs and performance issues while the browser is in beta.

## macOS (Apple Silicon)

Download the DMG, open it, and drag Elaris into Applications. Launch Elaris from Applications.

## Linux

Run `uname -m` to check your architecture. Choose the **x86-64** AppImage for `x86_64` or **ARM64** for `aarch64`.

From your downloads directory, replace `FILE.AppImage` with the downloaded filename:

```sh
chmod +x FILE.AppImage
./FILE.AppImage
```

## Verify a download

Before opening the file, you can compare its SHA-256 digest with the matching `.sha256` file on the downloads page. Run `shasum -a 256 FILE.dmg` on macOS or `sha256sum FILE.AppImage` on Linux, using the actual filename. If the digests differ, don't run the file.

## Report a problem

Check the [changelog](https://www.elarisbrowser.com/changelog) and [existing issues](https://github.com/obliqueco/elaris/issues) first. If the problem hasn't been reported, [open a browser issue](https://github.com/obliqueco/elaris/issues/new/choose) with your Elaris version, operating system, CPU architecture, steps to reproduce, and what happened versus what you expected. Remove personal information from screenshots and logs.
