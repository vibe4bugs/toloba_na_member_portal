// Generates iOS home-screen launch images in public/splash.
// Run from the project root: swift scripts/generate-splash.swift
// Prints the <link> tags for index.html.

import AppKit
import CoreImage

struct Screen {
    let width: Int   // CSS pixels, portrait
    let height: Int
    let scale: Int
}

let screens: [Screen] = [
    Screen(width: 440, height: 956, scale: 3),  // 16 Pro Max, 17 Pro Max
    Screen(width: 420, height: 912, scale: 3),  // Air
    Screen(width: 402, height: 874, scale: 3),  // 16 Pro, 17, 17 Pro
    Screen(width: 430, height: 932, scale: 3),  // 14 Pro Max, 15 Plus/Pro Max, 16 Plus
    Screen(width: 393, height: 852, scale: 3),  // 14 Pro, 15, 15 Pro, 16, 16e
    Screen(width: 428, height: 926, scale: 3),  // 12/13 Pro Max, 14 Plus
    Screen(width: 390, height: 844, scale: 3),  // 12, 13, 14
    Screen(width: 375, height: 812, scale: 3),  // X, XS, 11 Pro, 12/13 mini
    Screen(width: 414, height: 896, scale: 3),  // XS Max, 11 Pro Max
    Screen(width: 414, height: 896, scale: 2),  // XR, 11
    Screen(width: 414, height: 736, scale: 3),  // 8 Plus
    Screen(width: 375, height: 667, scale: 2),  // SE, 8
]

let light = NSColor(srgbRed: 1, green: 1, blue: 1, alpha: 1)
let dark = NSColor(srgbRed: 9 / 255, green: 9 / 255, blue: 11 / 255, alpha: 1)

let root = FileManager.default.currentDirectoryPath
let outDir = "\(root)/public/splash"
try FileManager.default.createDirectory(atPath: outDir, withIntermediateDirectories: true)

guard
    let iconData = FileManager.default.contents(atPath: "\(root)/public/pwa-512x512.png"),
    let icon = CIImage(data: iconData)
else { fatalError("Missing public/pwa-512x512.png") }

let context = CIContext()
let invert = CIFilter(name: "CIColorInvert")!
invert.setValue(icon, forKey: kCIInputImageKey)
guard
    let lightIcon = context.createCGImage(icon, from: icon.extent),
    let darkIcon = context.createCGImage(invert.outputImage!, from: icon.extent)
else { fatalError("Could not render the icon") }

func render(_ screen: Screen, background: NSColor, crest: CGImage, blend: CGBlendMode) -> Data {
    let w = screen.width * screen.scale
    let h = screen.height * screen.scale
    let space = CGColorSpace(name: CGColorSpace.sRGB)!
    let ctx = CGContext(
        data: nil, width: w, height: h, bitsPerComponent: 8, bytesPerRow: 0,
        space: space, bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue
    )!
    ctx.setFillColor(background.cgColor)
    ctx.fill(CGRect(x: 0, y: 0, width: w, height: h))
    // The icon has a solid square background; blending drops it into the canvas color.
    ctx.setBlendMode(blend)
    ctx.interpolationQuality = .high
    let size = Double(screen.width) * 0.42 * Double(screen.scale)
    let rect = CGRect(x: (Double(w) - size) / 2, y: (Double(h) - size) / 2, width: size, height: size)
    ctx.draw(crest, in: rect)
    let rep = NSBitmapImageRep(cgImage: ctx.makeImage()!)
    return rep.representation(using: .png, properties: [:])!
}

var links: [String] = []
for screen in screens {
    for (scheme, color, crest, blend) in [
        ("light", light, lightIcon, CGBlendMode.multiply),
        ("dark", dark, darkIcon, CGBlendMode.screen),
    ] {
        let name = "splash-\(screen.width)x\(screen.height)@\(screen.scale)x-\(scheme).png"
        let data = render(screen, background: color, crest: crest, blend: blend)
        FileManager.default.createFile(atPath: "\(outDir)/\(name)", contents: data)
        let media = "(device-width: \(screen.width)px) and (device-height: \(screen.height)px) and (-webkit-device-pixel-ratio: \(screen.scale)) and (orientation: portrait) and (prefers-color-scheme: \(scheme))"
        links.append("    <link rel=\"apple-touch-startup-image\" media=\"\(media)\" href=\"/splash/\(name)\" />")
    }
}

print(links.joined(separator: "\n"))
