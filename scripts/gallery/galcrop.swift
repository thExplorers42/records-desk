// galcrop <in.png> <out.png> <x> <y> <w> <h> [rx,ry,rw,rh ...]
// Crops to (x,y,w,h) in image pixels (top-left origin) after filling each redaction rectangle (same coordinates) white.
import Foundation
import CoreGraphics
import ImageIO
import UniformTypeIdentifiers
let a = CommandLine.arguments
guard a.count >= 7, let src = CGImageSourceCreateWithURL(URL(fileURLWithPath: a[1]) as CFURL, nil),
      let img = CGImageSourceCreateImageAtIndex(src, 0, nil) else { print("usage/read error"); exit(1) }
let W = img.width, H = img.height
guard let ctx = CGContext(data: nil, width: W, height: H, bitsPerComponent: 8, bytesPerRow: 0,
                          space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue) else { exit(1) }
ctx.draw(img, in: CGRect(x: 0, y: 0, width: W, height: H))
ctx.setFillColor(CGColor(red: 1, green: 1, blue: 1, alpha: 1))
for r in a.dropFirst(7) {
  let v = r.split(separator: ",").compactMap { Double($0) }
  if v.count == 4 { ctx.fill(CGRect(x: v[0], y: Double(H) - v[1] - v[3], width: v[2], height: v[3])) }  // flip y
}
guard let full = ctx.makeImage() else { exit(1) }
let x = Int(a[3])!, y = Int(a[4])!, w = Int(a[5])!, h = Int(a[6])!
guard let cropped = full.cropping(to: CGRect(x: x, y: y, width: min(w, W - x), height: min(h, H - y))),
      let dst = CGImageDestinationCreateWithURL(URL(fileURLWithPath: a[2]) as CFURL, UTType.png.identifier as CFString, 1, nil) else { exit(1) }
CGImageDestinationAddImage(dst, cropped, nil)
exit(CGImageDestinationFinalize(dst) ? 0 : 1)
