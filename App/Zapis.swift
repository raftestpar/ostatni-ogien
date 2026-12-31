import Foundation

/// Kopia zapisu gry w pliku. Pamięć przeglądarki (localStorage) system może wyczyścić, gdy brakuje miejsca,
/// a ten plik zostaje i wchodzi do kopii zapasowej telefonu.
final class Zapis {
    static let wspolny = Zapis()
    private let plik: URL
    private var dane: [String: String]

    private init() {
        let f = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
        try? FileManager.default.createDirectory(at: f, withIntermediateDirectories: true)
        plik = f.appendingPathComponent("zapis.json")
        dane = (try? JSONDecoder().decode([String: String].self, from: Data(contentsOf: plik))) ?? [:]
    }

    func ustaw(_ klucz: String, _ wartosc: String?) {
        guard dane[klucz] != wartosc else { return }
        dane[klucz] = wartosc
        if let d = try? JSONEncoder().encode(dane) { try? d.write(to: plik, options: .atomic) }
    }

    /// Skrypt wczytywany przed grą: oddaje brakujący zapis, wysyła zmiany do pliku i podłącza drgania.
    func skrypt() -> String {
        let j = (try? JSONEncoder().encode(dane)).map { String(decoding: $0, as: UTF8.self) } ?? "{}"
        return """
        (()=>{const D=\(j),L=localStorage,P=Storage.prototype,u=P.setItem,r=P.removeItem,
        w=o=>window.webkit.messageHandlers.gra.postMessage(o);
        addEventListener('error',e=>w({blad:e.message+' '+e.filename+':'+e.lineno}));
        for(const k in D)if(L.getItem(k)===null)u.call(L,k,D[k]);
        for(let i=0;i<L.length;i++){const k=L.key(i);if(!(k in D))w({klucz:k,wartosc:L.getItem(k)})}
        P.setItem=function(k,v){u.call(this,k,v);if(this===L)w({klucz:String(k),wartosc:String(v)})};
        P.removeItem=function(k){r.call(this,k);if(this===L)w({klucz:String(k)})};
        navigator.vibrate=d=>{w(Array.isArray(d)?{zle:1}:{drgnij:d});return true};
        const s=document.createElement('style');
        s.textContent='*{-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}'+
        '#card{background-color:#e5b26b!important}'; // tło karty, zanim wczyta się jej obrazek
        document.head.append(s)})();
        """
    }
}
