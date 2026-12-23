// Aplikace pro iPad: jen okno přes celou obrazovku, ve kterém běží webová hra.
// Soubory hry jsou přibalené v aplikaci, takže funguje i bez internetu.
import SwiftUI
import WebKit
import AVFoundation
import UniformTypeIdentifiers

@main
struct KocickaApp: App {
    var body: some Scene {
        WindowGroup {
            GameView()
                .ignoresSafeArea()
                .statusBarHidden(true)
                .persistentSystemOverlays(.hidden)
        }
    }
}

struct GameView: UIViewRepresentable {
    func makeCoordinator() -> Coordinator { Coordinator() }

    func makeUIView(context: Context) -> WKWebView {
        try? AVAudioSession.sharedInstance().setCategory(.ambient)
        let config = WKWebViewConfiguration()
        // Vlastní adresa app://hra/ (přes file:// by se nenačetly JavaScript moduly).
        config.setURLSchemeHandler(BundleFiles(), forURLScheme: "app")
        // Hra pozná, že běží jako aplikace.
        config.userContentController.addUserScript(WKUserScript(
            source: "window.nativeApp = true;", injectionTime: .atDocumentStart, forMainFrameOnly: true))
        config.userContentController.add(context.coordinator.emca, name: "emca")
        let web = WKWebView(frame: .zero, configuration: config)
        context.coordinator.emca.attach(to: web)
        web.uiDelegate = context.coordinator
        web.scrollView.isScrollEnabled = false
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.isOpaque = false
        web.backgroundColor = UIColor(red: 1, green: 0.96, blue: 0.88, alpha: 1)
        web.load(URLRequest(url: URL(string: "app://hra/index.html")!))
        return web
    }

    func updateUIView(_ view: WKWebView, context: Context) {}

    // Bez tohohle by v aplikaci nefungovala otázka "Opravdu začít znovu?".
    final class Coordinator: NSObject, WKUIDelegate {
        let emca = EmcaLink()

        func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage message: String,
                     initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
            guard let root = webView.window?.rootViewController else { return completionHandler(false) }
            let alert = UIAlertController(title: nil, message: message, preferredStyle: .alert)
            alert.addAction(UIAlertAction(title: "Ne", style: .cancel) { _ in completionHandler(false) })
            alert.addAction(UIAlertAction(title: "Ano", style: .destructive) { _ in completionHandler(true) })
            root.present(alert, animated: true)
        }
    }
}

// Podává soubory hry z balíčku aplikace.
final class BundleFiles: NSObject, WKURLSchemeHandler {
    func webView(_ webView: WKWebView, start task: WKURLSchemeTask) {
        guard let url = task.request.url, let base = Bundle.main.resourceURL,
              let data = try? Data(contentsOf: base.appendingPathComponent(url.path)) else {
            task.didFailWithError(URLError(.fileDoesNotExist))
            return
        }
        let ext = url.pathExtension.lowercased()
        let type = ext == "js" ? "text/javascript"
            : UTType(filenameExtension: ext)?.preferredMIMEType ?? "application/octet-stream"
        let response = HTTPURLResponse(url: url, statusCode: 200, httpVersion: "HTTP/1.1",
            headerFields: ["Content-Type": type + "; charset=utf-8", "Content-Length": "\(data.count)"])!
        task.didReceive(response)
        task.didReceive(data)
        task.didFinish()
    }

    func webView(_ webView: WKWebView, stop task: WKURLSchemeTask) {}
}
