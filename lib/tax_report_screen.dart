import 'package:flutter/material.dart';
import 'package:webview_flutter/webview_flutter.dart';
// import 'package:url_launcher/url_launcher.dart'; // Replaced by internal viewer
import 'pdf_viewer_screen.dart';

class TaxReportScreen extends StatefulWidget {
  final String url;

  const TaxReportScreen({super.key, required this.url});

  @override
  State<TaxReportScreen> createState() => _TaxReportScreenState();
}

class _TaxReportScreenState extends State<TaxReportScreen> {
  late final WebViewController _controller;
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _controller = WebViewController()
      ..setJavaScriptMode(JavaScriptMode.unrestricted)
      ..setBackgroundColor(const Color(0x00000000))
      ..setNavigationDelegate(
        NavigationDelegate(
          onPageStarted: (String url) {
            if (mounted) {
              setState(() {
                _isLoading = true;
              });
            }
          },
          onPageFinished: (String url) {
            if (mounted) {
              setState(() {
                _isLoading = false;
              });
            }
          },
          onWebResourceError: (WebResourceError error) {
            debugPrint('Web Resource Error: ${error.description}');
          },
          onNavigationRequest: (NavigationRequest request) {
            if (request.url.toLowerCase().endsWith('.pdf') || 
                request.url.contains('google.com/drive') || 
                request.url.contains('docs.google.com') ||
                request.url.contains('/export?format=pdf')) {
              
              // Open PDF in native viewer
              Navigator.of(context).push(
                MaterialPageRoute(
                  builder: (context) => PdfViewerScreen(url: request.url),
                ),
              );
              return NavigationDecision.prevent;
            }
            return NavigationDecision.navigate;
          },
        ),
      )
      ..loadRequest(Uri.parse(widget.url));
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        leading: IconButton(
          icon: const Icon(Icons.arrow_back_ios, color: Color(0xFFD4AF37)),
          onPressed: () => Navigator.of(context).pop(),
        ),
        title: const Text(
          "Tax Report",
          style: TextStyle(color: Colors.white),
        ),
        backgroundColor: const Color(0xFF0D3D2D), // Dark Green
        iconTheme: const IconThemeData(color: Color(0xFFD4AF37)), // Gold
        actions: [
          IconButton(
            icon: const Icon(Icons.notifications_none, color: Color(0xFFD4AF37)),
            onPressed: () {},
          ),
        ],
      ),
      body: Stack(
        children: [
          WebViewWidget(controller: _controller),
          if (_isLoading)
            const Center(
              child: CircularProgressIndicator(
                color: Color(0xFF0D3D2D),
              ),
            ),
        ],
      ),
    );
  }
}
