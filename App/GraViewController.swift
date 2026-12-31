import UIKit
import WebKit

/// Pełnoekranowe okno, które wyświetla grę z plików zaszytych w aplikacji. Internet nie jest potrzebny.
final class GraViewController: UIViewController, WKNavigationDelegate, WKUIDelegate, WKScriptMessageHandler {
    // Od tego adresu zależy, gdzie leży zapis gry. Nie zmieniać.
    private static let start = URL(string: "gra://ostatni-ogien/index.html")!
    private var web: WKWebView!
    private var awarie = 0

    override var prefersStatusBarHidden: Bool { true }
    override var prefersHomeIndicatorAutoHidden: Bool { true }
    // Pierwsze przesunięcie od dołu trafia do gry, dopiero drugie zamyka aplikację.
    override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { .bottom }

    override func viewDidLoad() {
        super.viewDidLoad()
        let tlo = UIColor(named: "Tlo")
        view.backgroundColor = tlo
        let k = WKWebViewConfiguration()
        k.setURLSchemeHandler(PlikiGry(), forURLScheme: "gra")
        k.mediaTypesRequiringUserActionForPlayback = []
        k.allowsInlineMediaPlayback = true
        k.defaultWebpagePreferences.preferredContentMode = .mobile
        k.userContentController.add(SlabyOdbiorca(self), name: "gra")
        #if DEBUG
        // Próba: przeglądarka zapomina wszystko, więc zapis musi wrócić z pliku.
        if ProcessInfo.processInfo.arguments.contains("-probaBezPamieci") { k.websiteDataStore = .nonPersistent() }
        #endif
        web = WKWebView(frame: view.bounds, configuration: k)
        web.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        web.isOpaque = false
        web.backgroundColor = tlo
        web.scrollView.backgroundColor = tlo
        web.scrollView.isScrollEnabled = false
        web.scrollView.bounces = false
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.allowsLinkPreview = false
        web.allowsBackForwardNavigationGestures = false
        web.navigationDelegate = self
        web.uiDelegate = self
        #if DEBUG
        if #available(iOS 16.4, *) { web.isInspectable = true }
        #endif
        view.addSubview(web)
        PlikiGry.skala = min(view.bounds.width, view.bounds.height) >= 700 ? 1.35 : 1
        web.load(URLRequest(url: Self.start))
    }

    override func viewDidLayoutSubviews() {
        super.viewDidLayoutSubviews()
        // Na iPadzie przyciski i napisy byłyby za małe, więc całość jest powiększona. W wąskim oknie nie.
        // (pageZoom się nie nadaje: gra widzi wtedy szerokość sprzed powiększenia i wychodzi poza ekran.)
        let z = min(view.bounds.width, view.bounds.height) >= 700 ? 1.35 : 1
        guard z != PlikiGry.skala else { return }
        PlikiGry.skala = z
        web.evaluateJavaScript("document.querySelector('meta[name=viewport]').content='\(PlikiGry.widok)'")
    }

    // MARK: wiadomości z gry

    func userContentController(_ c: WKUserContentController, didReceive m: WKScriptMessage) {
        guard let d = m.body as? [String: Any] else { return }
        if let klucz = d["klucz"] as? String { Zapis.wspolny.ustaw(klucz, d["wartosc"] as? String) }
        if let ms = d["drgnij"] as? Double {
            let styl: UIImpactFeedbackGenerator.FeedbackStyle = ms < 60 ? .medium : .heavy
            UIImpactFeedbackGenerator(style: styl).impactOccurred()
        }
        #if DEBUG
        if let b = d["blad"] as? String { // w próbach błąd gry ma być widać na zdjęciu
            let n = UILabel(frame: view.bounds.insetBy(dx: 20, dy: 80))
            n.numberOfLines = 0; n.text = b; n.textColor = .white; n.backgroundColor = .red
            n.accessibilityIdentifier = "blad"
            view.addSubview(n)
        }
        #endif
        if d["zle"] != nil { UINotificationFeedbackGenerator().notificationOccurred(.warning) }
    }

    // MARK: nawigacja

    func webView(_ w: WKWebView, decidePolicyFor a: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let u = a.request.url else { return decisionHandler(.cancel) }
        if u.scheme == "gra" { return decisionHandler(.allow) }
        // Odnośnik na zewnątrz (polityka prywatności) otwiera Safari, i tylko po dotknięciu.
        if u.scheme == "https", a.navigationType == .linkActivated { UIApplication.shared.open(u) }
        decisionHandler(.cancel)
    }

    // Gdy system zabije silnik strony, gra wczytuje się od nowa ze stanu zapisanego na bieżąco, ale nie w kółko.
    func webViewWebContentProcessDidTerminate(_ w: WKWebView) {
        awarie += 1
        if awarie <= 5 { w.load(URLRequest(url: Self.start)) }
    }
}

/// WKUserContentController trzyma odbiorcę na stałe; ten pośrednik zapobiega wyciekowi pamięci.
private final class SlabyOdbiorca: NSObject, WKScriptMessageHandler {
    weak var cel: WKScriptMessageHandler?
    init(_ c: WKScriptMessageHandler) { cel = c }
    func userContentController(_ c: WKUserContentController, didReceive m: WKScriptMessage) {
        cel?.userContentController(c, didReceive: m)
    }
}
