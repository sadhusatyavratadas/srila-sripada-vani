import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import '../models/devotional_models.dart';
import '../services/api_service.dart';
import '../theme/app_theme.dart';

class SavedScreen extends StatefulWidget {
  final AmrtavaniApiService api;
  const SavedScreen({super.key, required this.api});

  @override
  State<SavedScreen> createState() => _SavedScreenState();
}

class _SavedScreenState extends State<SavedScreen> {
  final TextEditingController _urlController = TextEditingController();
  List<QuotationModel> _saved = [];

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    final url = await widget.api.getBaseUrl();
    final saved = await widget.api.getSavedQuotations();
    setState(() {
      _urlController.text = url;
      _saved = saved;
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Offline Saved & Settings')),
      body: ListView(
        padding: const EdgeInsets.all(20),
        children: [
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Backend API Endpoint',
                    style: GoogleFonts.notoSerif(
                      fontSize: 16,
                      fontWeight: FontWeight.w600,
                      color: AmrtavaniTheme.forestGreen,
                    ),
                  ),
                  const SizedBox(height: 8),
                  TextField(
                    controller: _urlController,
                    decoration: const InputDecoration(
                      hintText: 'http://10.0.2.2:8080',
                      border: OutlineInputBorder(),
                    ),
                  ),
                  const SizedBox(height: 10),
                  ElevatedButton(
                    onPressed: () async {
                      await widget.api.setBaseUrl(_urlController.text);
                      if (mounted) {
                        ScaffoldMessenger.of(context).showSnackBar(
                          const SnackBar(content: Text('Backend API URL saved')),
                        );
                      }
                    },
                    child: const Text('Save Server URL'),
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 20),
          Text(
            'Offline Saved Quotations (${_saved.length})',
            style: GoogleFonts.notoSerif(
              fontSize: 17,
              fontWeight: FontWeight.w600,
              color: AmrtavaniTheme.forestGreen,
            ),
          ),
          const SizedBox(height: 10),
          if (_saved.isEmpty)
            const Text('Tap the bookmark icon on any quotation to cache it offline.')
          else
            ..._saved.map(
              (q) => Card(
                margin: const EdgeInsets.only(bottom: 12),
                child: ListTile(
                  title: Text('“${q.exactQuote}”', style: GoogleFonts.notoSerif(fontSize: 14)),
                  subtitle: Padding(
                    padding: const EdgeInsets.only(top: 6),
                    child: Text(q.sourceTitle),
                  ),
                  trailing: IconButton(
                    icon: const Icon(Icons.delete_outline),
                    onPressed: () async {
                      await widget.api.toggleSaveQuotation(q);
                      _load();
                    },
                  ),
                ),
              ),
            ),
        ],
      ),
    );
  }
}