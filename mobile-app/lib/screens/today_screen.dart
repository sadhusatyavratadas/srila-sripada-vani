import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:google_fonts/google_fonts.dart';
import '../models/devotional_models.dart';
import '../services/api_service.dart';
import '../theme/app_theme.dart';

class TodayScreen extends StatefulWidget {
  final AmrtavaniApiService api;
  const TodayScreen({super.key, required this.api});

  @override
  State<TodayScreen> createState() => _TodayScreenState();
}

class _TodayScreenState extends State<TodayScreen> {
  QuotationModel? _todayQuote;
  bool _loading = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final q = await widget.api.fetchTodaysQuotation();
      setState(() {
        _todayQuote = q;
        _loading = false;
      });
    } catch (e) {
      setState(() {
        _error = e.toString();
        _loading = false;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Column(
          children: [
            Text(
              'अमृत वाणी',
              style: GoogleFonts.notoSansDevanagari(
                fontSize: 13,
                color: const Color(0xFFE9C46A),
                fontWeight: FontWeight.w700,
              ),
            ),
            const Text('AMṚTA VĀṆĪ'),
          ],
        ),
        actions: [
          IconButton(icon: const Icon(Icons.refresh), onPressed: _load),
        ],
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : RefreshIndicator(
              onRefresh: _load,
              child: ListView(
                padding: const EdgeInsets.all(20),
                children: [
                  Text(
                    'Dedicated to His Divine Grace\nBhaktisvarūpa Dāmodara Swami Maharaj',
                    textAlign: TextAlign.center,
                    style: GoogleFonts.notoSerif(
                      fontSize: 14,
                      color: AmrtavaniTheme.mutedSlate,
                      fontStyle: FontStyle.italic,
                    ),
                  ),
                  const SizedBox(height: 18),
                  if (_error != null)
                    Card(
                      child: Padding(
                        padding: const EdgeInsets.all(16),
                        child: Text(
                          'Unable to reach backend server.\nCheck server URL in Saved & Settings.\n\n$_error',
                          style: const TextStyle(color: Colors.redAccent),
                        ),
                      ),
                    )
                  else if (_todayQuote == null)
                    Card(
                      child: Padding(
                        padding: const EdgeInsets.all(24),
                        child: Column(
                          children: [
                            const Icon(Icons.auto_stories, size: 42, color: AmrtavaniTheme.antiqueGold),
                            const SizedBox(height: 12),
                            Text(
                              'No Published Quotation Yet',
                              style: GoogleFonts.notoSerif(
                                fontSize: 18,
                                fontWeight: FontWeight.w600,
                                color: AmrtavaniTheme.forestGreen,
                              ),
                            ),
                            const SizedBox(height: 8),
                            const Text(
                              'Publish a verified quotation through the Admin CMS workflow (DRAFT → PUBLISHED) and pull down to refresh.',
                              textAlign: TextAlign.center,
                            ),
                          ],
                        ),
                      ),
                    )
                  else
                    _buildQuotationCard(_todayQuote!),
                ],
              ),
            ),
    );
  }

  Widget _buildQuotationCard(QuotationModel q) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(22),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                  decoration: BoxDecoration(
                    color: AmrtavaniTheme.forestGreen,
                    borderRadius: BorderRadius.circular(20),
                  ),
                  child: const Text(
                    'TODAY’S AMṚTA VĀṆĪ',
                    style: TextStyle(color: Colors.white, fontSize: 11, fontWeight: FontWeight.w600),
                  ),
                ),
                const Spacer(),
                IconButton(
                  tooltip: 'Save Offline',
                  icon: const Icon(Icons.bookmark_add_outlined, color: AmrtavaniTheme.forestGreen),
                  onPressed: () async {
                    await widget.api.toggleSaveQuotation(q);
                    if (mounted) {
                      ScaffoldMessenger.of(context).showSnackBar(
                        const SnackBar(content: Text('Updated offline saved quotations')),
                      );
                    }
                  },
                ),
                IconButton(
                  tooltip: 'Copy with Citation',
                  icon: const Icon(Icons.copy, color: AmrtavaniTheme.forestGreen),
                  onPressed: () {
                    final formatted = '“${q.exactQuote}”\n— His Divine Grace Bhaktisvarūpa Dāmodara Swami Maharaj (${q.sourceTitle})';
                    Clipboard.setData(ClipboardData(text: formatted));
                    ScaffoldMessenger.of(context).showSnackBar(
                      const SnackBar(content: Text('Copied verbatim quote with citation')),
                    );
                  },
                ),
              ],
            ),
            const SizedBox(height: 16),
            Text(
              '“${q.exactQuote}”',
              style: GoogleFonts.notoSerif(
                fontSize: 19,
                height: 1.65,
                color: AmrtavaniTheme.charcoal,
              ),
            ),
            if (q.englishTranslation != null && q.englishTranslation!.isNotEmpty) ...[
              const SizedBox(height: 14),
              Text(
                q.englishTranslation!,
                style: GoogleFonts.notoSerif(
                  fontSize: 15,
                  fontStyle: FontStyle.italic,
                  color: AmrtavaniTheme.mutedSlate,
                ),
              ),
            ],
            const Divider(height: 28),
            Text(
              'Primary Source: ${q.sourceTitle}',
              style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 13, color: AmrtavaniTheme.forestGreen),
            ),
            const SizedBox(height: 4),
            Text(
              '${q.sourceInstitution}${q.pageReference != null ? ' • ${q.pageReference}' : ''}${q.recordedDate != null ? ' • ${q.recordedDate}' : ''}',
              style: const TextStyle(fontSize: 12, color: AmrtavaniTheme.mutedSlate),
            ),
            if (q.attributionText.isNotEmpty) ...[
              const SizedBox(height: 4),
              Text(
                q.attributionText,
                style: const TextStyle(fontSize: 11, color: AmrtavaniTheme.mutedSlate),
              ),
            ],
          ],
        ),
      ),
    );
  }
}