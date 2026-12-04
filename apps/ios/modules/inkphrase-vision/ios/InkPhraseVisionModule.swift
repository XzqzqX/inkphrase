import ExpoModulesCore
import Vision
import ImageIO
import Foundation

public final class InkPhraseVisionModule: Module {
  public func definition() -> ModuleDefinition {
    Name("InkPhraseVision")
    AsyncFunction("recognize") { (uri: String) -> [String: Any] in
      guard let url = URL(string: uri), url.isFileURL,
            let source = CGImageSourceCreateWithURL(url as CFURL, nil),
            let image = CGImageSourceCreateImageAtIndex(source, 0, nil) else {
        throw NSError(domain: "InkPhraseVision", code: 1, userInfo: [NSLocalizedDescriptionKey: "无法读取照片，请重新选择。"])
      }
      // JS normalizes orientation before writing this image. Coordinates use that same bitmap.
      let request = VNRecognizeTextRequest()
      request.recognitionLevel = .accurate
      request.recognitionLanguages = ["en-US"]
      request.usesLanguageCorrection = true
      let handler = VNImageRequestHandler(cgImage: image, orientation: .up, options: [:])
      try handler.perform([request])
      var words: [[String: Any]] = []
      var lines: [String] = []
      let regex = try NSRegularExpression(pattern: "\\S+")
      for (lineIndex, observation) in (request.results ?? []).enumerated() {
        guard let candidate = observation.topCandidates(1).first else { continue }
        let text = candidate.string
        lines.append(text)
        for match in regex.matches(in: text, range: NSRange(text.startIndex..., in: text)) {
          guard let range = Range(match.range, in: text),
                let box = try candidate.boundingBox(for: range) else { continue }
          let rect = box.boundingBox
          words.append([
            "id": words.count, "line": lineIndex, "text": String(text[range]),
            "x": Double(rect.minX), "y": Double(1 - rect.maxY),
            "width": Double(rect.width), "height": Double(rect.height),
            "confidence": Double(candidate.confidence)
          ])
        }
      }
      return ["words": words, "text": lines.joined(separator: "\n"), "width": image.width, "height": image.height]
    }
  }
}
