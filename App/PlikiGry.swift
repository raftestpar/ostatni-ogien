import WebKit

/// Podaje grze pliki z folderu gra/ w aplikacji.
final class PlikiGry: NSObject, WKURLSchemeHandler {
    /// Powiększenie całej gry i odpowiadający mu opis widoku strony.
    static var skala = 1.0
    static var widok: String {
        (skala == 1 ? "width=device-width," : "")
            + "initial-scale=\(skala),minimum-scale=\(skala),maximum-scale=\(skala),user-scalable=no,viewport-fit=cover"
    }

    private let folder = Bundle.main.resourceURL!.appendingPathComponent("gra", isDirectory: true).standardizedFileURL
    private static let typy = ["html": "text/html", "js": "text/javascript", "css": "text/css",
                               "woff2": "font/woff2", "txt": "text/plain", "png": "image/png"]

    func webView(_ w: WKWebView, start z: WKURLSchemeTask) {
        let u = z.request.url!
        let plik = folder.appendingPathComponent(u.path).standardizedFileURL
        var dane: Data?
        if u.path == "/ios.js" {
            dane = Data(Zapis.wspolny.skrypt().utf8)
        } else if plik.path.hasPrefix(folder.path + "/") {
            dane = try? Data(contentsOf: plik)
        }
        if u.path == "/index.html", let d = dane {
            // Dodatki dla iOS wczytują się przed grą, a strony nie da się powiększyć dwoma palcami.
            dane = Data(String(decoding: d, as: UTF8.self)
                .replacingOccurrences(of: "<head>", with: "<head><script src=\"ios.js\"></script>")
                .replacingOccurrences(of: "width=device-width,initial-scale=1,viewport-fit=cover", with: Self.widok).utf8)
        }
        let typ = Self.typy[plik.pathExtension] ?? "application/octet-stream"
        let n = ["Content-Type": typ.hasPrefix("text/") ? typ + "; charset=utf-8" : typ, "Cache-Control": "no-store"]
        z.didReceive(HTTPURLResponse(url: u, statusCode: dane == nil ? 404 : 200, httpVersion: "HTTP/1.1", headerFields: n)!)
        z.didReceive(dane ?? Data())
        z.didFinish()
    }

    func webView(_ w: WKWebView, stop z: WKURLSchemeTask) {}
}
