import XCTest

/// Sprawdza grę w prawdziwym silniku iOS: start, dotyk, zapis po zamknięciu i po utracie pamięci przeglądarki.
final class Proby: XCTestCase {
    override func setUp() { continueAfterFailure = false }

    override func tearDown() { XCUIApplication().terminate() }

    private func zdjecie(_ n: String) {
        let z = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
        z.name = n
        z.lifetime = .keepAlways
        add(z)
    }

    private func gra(_ jezyk: String, _ arg: [String] = []) -> XCUIApplication {
        let a = XCUIApplication()
        a.launchArguments = ["-AppleLanguages", "(\(jezyk))"] + arg
        a.launch()
        return a
    }

    private func dotknij(_ a: XCUIApplication, _ n: String) {
        let b = a.webViews.buttons[n].firstMatch
        XCTAssertTrue(b.waitForExistence(timeout: 60), "Brak przycisku \(n)")
        // Napisy są na ekranie, zanim gra się wczyta, a symulator w GitHubie jest powolny.
        if n == "Graj" { sleep(20) }
        XCTAssertFalse(a.staticTexts["blad"].exists, a.staticTexts["blad"].exists ? a.staticTexts["blad"].label : "")
        b.tap()
    }

    func testStartIZapis() {
        var a = gra("pl")
        XCTAssertTrue(a.webViews.buttons["Graj"].firstMatch.waitForExistence(timeout: 90))
        sleep(2)
        zdjecie("1-tytul")
        dotknij(a, "Graj")
        sleep(8)
        zdjecie("2-opowiesc")
        for _ in 0..<8 {
            let b = a.webViews.buttons["Dalej"].firstMatch
            guard b.waitForExistence(timeout: 5) else { break }
            b.tap()
            sleep(1)
        }
        sleep(3)
        zdjecie("3-pierwszy-dzien")
        a.terminate()
        // zwykłe ponowne uruchomienie, potem takie z pustą pamięcią przeglądarki
        for (n, arg) in [("4-po-powrocie", []), ("5-zapis-z-pliku", ["-probaBezPamieci"])] {
            a = gra("pl", arg)
            dotknij(a, "Graj")
            let naMapie = a.webViews.descendants(matching: .any).matching(NSPredicate(format: "label CONTAINS[cd] 'Dotknij lasu'")).firstMatch
            XCTAssertTrue(naMapie.waitForExistence(timeout: 20), "Gra nie wróciła na mapę")
            zdjecie(n)
            XCTAssertFalse(a.webViews.buttons["Dalej"].exists, "Opowieść zaczęła się od nowa, czyli zapis przepadł")
            a.terminate()
        }
    }

    func testJezykITabletWPoziomie() {
        let a = gra("de")
        sleep(25)
        zdjecie("6-niemiecki")
        XCTAssertFalse(a.webViews.buttons["Graj"].exists)
        if UIDevice.current.userInterfaceIdiom == .pad {
            XCUIDevice.shared.orientation = .landscapeLeft
            sleep(3)
            zdjecie("7-poziomo")
            XCTAssertTrue(a.webViews.buttons["Spielen"].firstMatch.isHittable, "Przycisk poza ekranem")
            XCUIDevice.shared.orientation = .portrait
        }
    }
}
