import SwiftUI
import WebKit

private enum BalmartConfig {
    static let startURL = URL(string: "https://balmart.balinzenzeaggrey.workers.dev")!
    static let allowedHost = "balmart.balinzenzeaggrey.workers.dev"
}

struct ContentView: View {
    @State private var progress: Double = 0
    @State private var isLoading = true
    @State private var canGoBack = false
    @State private var canGoForward = false
    @State private var reloadAction: (() -> Void)?
    @State private var backAction: (() -> Void)?
    @State private var forwardAction: (() -> Void)?

    var body: some View {
        VStack(spacing: 0) {
            if isLoading {
                ProgressView(value: progress)
                    .tint(Color(red: 0.76, green: 0.94, blue: 0.18))
                    .frame(height: 3)
            } else {
                Color(red: 0.0, green: 0.23, blue: 0.13).frame(height: 3)
            }

            BalmartWebView(
                progress: $progress,
                isLoading: $isLoading,
                canGoBack: $canGoBack,
                canGoForward: $canGoForward,
                reloadAction: $reloadAction,
                backAction: $backAction,
                forwardAction: $forwardAction
            )
            .ignoresSafeArea(edges: .bottom)

            HStack(spacing: 0) {
                toolButton("chevron.left", enabled: canGoBack) { backAction?() }
                Spacer()
                Text("Balmart")
                    .font(.system(size: 12, weight: .semibold))
                    .foregroundStyle(Color(red: 0.0, green: 0.23, blue: 0.13))
                Spacer()
                toolButton("chevron.right", enabled: canGoForward) { forwardAction?() }
                toolButton("arrow.clockwise", enabled: true) { reloadAction?() }
            }
            .padding(.horizontal, 22)
            .padding(.top, 9)
            .padding(.bottom, 5)
            .background(.white)
        }
        .background(.white)
        .tint(Color(red: 0.0, green: 0.23, blue: 0.13))
    }

    private func toolButton(_ symbol: String, enabled: Bool, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Image(systemName: symbol)
                .font(.system(size: 17, weight: .semibold))
                .frame(width: 42, height: 32)
                .contentShape(Rectangle())
        }
        .disabled(!enabled)
        .foregroundStyle(enabled ? Color(red: 0.0, green: 0.23, blue: 0.13) : .gray.opacity(0.35))
    }
}

private struct BalmartWebView: UIViewRepresentable {
    @Binding var progress: Double
    @Binding var isLoading: Bool
    @Binding var canGoBack: Bool
    @Binding var canGoForward: Bool
    @Binding var reloadAction: (() -> Void)?
    @Binding var backAction: (() -> Void)?
    @Binding var forwardAction: (() -> Void)?

    func makeCoordinator() -> Coordinator { Coordinator(self) }

    func makeUIView(context: Context) -> WKWebView {
        let configuration = WKWebViewConfiguration()
        configuration.allowsInlineMediaPlayback = true

        let webView = WKWebView(frame: .zero, configuration: configuration)
        webView.navigationDelegate = context.coordinator
        webView.allowsBackForwardNavigationGestures = true
        webView.scrollView.contentInsetAdjustmentBehavior = .never
        webView.isOpaque = false
        webView.backgroundColor = .white

        context.coordinator.observe(webView)
        reloadAction = { [weak webView] in webView?.reload() }
        backAction = { [weak webView] in if webView?.canGoBack == true { webView?.goBack() } }
        forwardAction = { [weak webView] in if webView?.canGoForward == true { webView?.goForward() } }

        webView.load(URLRequest(url: BalmartConfig.startURL, cachePolicy: .useProtocolCachePolicy, timeoutInterval: 30))
        return webView
    }

    func updateUIView(_ webView: WKWebView, context: Context) {}

    static func dismantleUIView(_ webView: WKWebView, coordinator: Coordinator) {
        coordinator.stopObserving()
        webView.navigationDelegate = nil
    }

    final class Coordinator: NSObject, WKNavigationDelegate {
        private var parent: BalmartWebView
        private var progressObservation: NSKeyValueObservation?
        private var loadingObservation: NSKeyValueObservation?
        private weak var observedWebView: WKWebView?

        init(_ parent: BalmartWebView) { self.parent = parent }

        func observe(_ webView: WKWebView) {
            observedWebView = webView
            progressObservation = webView.observe(\.estimatedProgress, options: [.initial, .new]) { [weak self] view, _ in
                DispatchQueue.main.async { self?.parent.progress = view.estimatedProgress }
            }
            loadingObservation = webView.observe(\.isLoading, options: [.initial, .new]) { [weak self] view, _ in
                DispatchQueue.main.async {
                    self?.parent.isLoading = view.isLoading
                    self?.parent.canGoBack = view.canGoBack
                    self?.parent.canGoForward = view.canGoForward
                }
            }
        }

        func stopObserving() {
            progressObservation = nil
            loadingObservation = nil
        }

        func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
            guard let url = navigationAction.request.url else {
                decisionHandler(.cancel)
                return
            }

            let scheme = url.scheme?.lowercased() ?? ""
            if ["tel", "mailto", "sms", "whatsapp"].contains(scheme) {
                UIApplication.shared.open(url)
                decisionHandler(.cancel)
                return
            }

            if let host = url.host?.lowercased(),
               host != BalmartConfig.allowedHost,
               scheme == "http" || scheme == "https" {
                UIApplication.shared.open(url)
                decisionHandler(.cancel)
                return
            }

            decisionHandler(.allow)
        }
    }
}
