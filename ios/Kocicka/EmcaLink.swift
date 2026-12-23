// Propojení s webovou aplikací Emčin den. Jen čte, nic v ní nemění.
//
// Hra pošle zprávu "check" (načti úkoly) nebo "login" (ukaž přihlášení). Pro čtení se pod hrou
// otevře stránka Emčina dne, skript js/emca-read.js z ní přečte nesplněné úkoly a stránka se zase zavře.
// Heslo se píše přímo na stránku Emčina dne. Hra ho nevidí, zůstane jen přihlášení (cookies).
import SwiftUI
import WebKit

final class EmcaLink: NSObject, WKScriptMessageHandler, WKNavigationDelegate {
    private let home = URL(string: "https://emca-app.vercel.app/")!
    private weak var game: WKWebView?
    private var page: WKWebView?          // schovaná stránka, existuje jen během čtení
    private var deadline = Date()
    private weak var loginSheet: UIViewController?
    private weak var loginPage: WKWebView?

    func attach(to game: WKWebView) { self.game = game }

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        switch message.body as? String {
        case "check": check()
        case "login": showLogin()
        default: break
        }
    }

    private func report(_ json: String) {
        game?.evaluateJavaScript("window.emcaReport && window.emcaReport(\(json))", completionHandler: nil)
    }

    // ---------- Čtení ----------
    private func check() {
        guard page == nil, loginSheet == nil, let window = game?.window else { return }
        // Stránka musí být v okně, jinak by si myslela, že ji nikdo nevidí, a nic by nenačetla.
        let web = WKWebView(frame: window.bounds)
        web.isUserInteractionEnabled = false
        web.accessibilityElementsHidden = true
        web.navigationDelegate = self
        window.insertSubview(web, at: 0)
        page = web
        deadline = Date().addingTimeInterval(25)
        web.load(URLRequest(url: home))
        poll(web)
    }

    private func poll(_ web: WKWebView) {
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.7) { [weak self] in
            guard let self, self.page === web else { return }
            guard Date() < self.deadline else { return self.finish("{\"state\":\"error\"}") }
            guard web.url?.host == self.home.host, let script = Self.reader else { return self.poll(web) }
            web.evaluateJavaScript(script) { [weak self] value, _ in
                guard let self, self.page === web else { return }
                guard let json = value as? String, !json.contains("\"state\":\"wait\"") else { return self.poll(web) }
                self.finish(json)
            }
        }
    }

    private func finish(_ json: String) {
        page?.stopLoading()
        page?.removeFromSuperview()
        page = nil
        report(json)
    }

    private static let reader: String? = Bundle.main.resourceURL
        .flatMap { try? String(contentsOf: $0.appendingPathComponent("js/emca-read.js"), encoding: .utf8) }

    // ---------- Přihlášení ----------
    private func showLogin() {
        guard loginSheet == nil, let root = game?.window?.rootViewController else { return }
        page?.removeFromSuperview()
        page = nil
        // Nejdřív se zahodí staré přihlášení, ať jde vyměnit třeba rodičovský účet za dětský.
        forgetLogin { [weak self] in
            guard let self else { return }
            let web = WKWebView(frame: .zero)
            web.navigationDelegate = self
            let screen = UIViewController()
            screen.view = web
            screen.title = "Emčin den: dětský účet"
            screen.navigationItem.rightBarButtonItem = UIBarButtonItem(
                title: "Zavřít", primaryAction: UIAction { [weak self] _ in self?.closeLogin() })
            let sheet = UINavigationController(rootViewController: screen)
            sheet.isModalInPresentation = true
            self.loginSheet = sheet
            self.loginPage = web
            web.load(URLRequest(url: self.home.appendingPathComponent("vstup")))
            root.present(sheet, animated: true)
        }
    }

    private func closeLogin() {
        guard let sheet = loginSheet else { return }
        loginSheet = nil
        loginPage = nil
        sheet.dismiss(animated: true) { [weak self] in self?.check() }
    }

    private func forgetLogin(then done: @escaping () -> Void) {
        let jar = WKWebsiteDataStore.default().httpCookieStore
        jar.getAllCookies { [home] cookies in
            let group = DispatchGroup()
            for cookie in cookies where cookie.domain.hasSuffix(home.host!) {
                group.enter()
                jar.delete(cookie) { group.leave() }
            }
            group.notify(queue: .main, execute: done)
        }
    }

    // Po přihlášení skončí dítě na nástěnce a rodič na /ucet.
    func webView(_ web: WKWebView, didFinish navigation: WKNavigation!) {
        guard web === loginPage else { return }
        if web.url?.path == "/" { closeLogin() }
        if web.url?.path == "/ucet" {
            // Rodičovské přihlášení na dětském iPadu nesmí zůstat.
            forgetLogin { [weak self] in
                self?.loginSheet?.dismiss(animated: true)
                self?.loginSheet = nil
                self?.loginPage = nil
                self?.report("{\"state\":\"parent\"}")
            }
        }
    }

    // Jiné stránky než Emčin den se tu neotevřou.
    func webView(_ web: WKWebView, decidePolicyFor action: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        let url = action.request.url
        decisionHandler(url?.scheme == "https" && url?.host == home.host ? .allow : .cancel)
    }
}
