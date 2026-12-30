import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import '../models/devotional_models.dart';
import '../services/api_service.dart';
import '../theme/app_theme.dart';

class PanchangScreen extends StatefulWidget {
  final AmrtavaniApiService api;
  const PanchangScreen({super.key, required this.api});

  @override
  State<PanchangScreen> createState() => _PanchangScreenState();
}

class _PanchangScreenState extends State<PanchangScreen> {
  static const List> _sacredLocations = [
    {'name': 'Imphal, Manipur (Birthplace)', 'lat': 24.8170, 'lon': 93.9368, 'tz': 'Asia/Kolkata'},
    {'name': 'Śrī Vṛndāvana Dhāma', 'lat': 27.5806, 'lon': 77.7006, 'tz': 'Asia/Kolkata'},
    {'name': 'Śrīdhāma Māyāpur', 'lat': 23.4231, 'lon': 88.3881, 'tz': 'Asia/Kolkata'},
    {'name': 'Hyderabad, Telangana', 'lat': 17.4401, 'lon': 78.3489, 'tz': 'Asia/Kolkata'},
  ];

  int _selectedIdx = 0;
  GayatriTimingsModel? _timings;
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _loadTimings();
  }

  Future<void> _loadTimings() async {
    setState(() => _loading = true);
    final loc = _sacredLocations[_selectedIdx];
    try {
      final res = await widget.api.fetchGayatriTimings(
        lat: loc['lat'] as double,
        lon: loc['lon'] as double,
        tz: loc['tz'] as String,
      );
      setState(() {
        _timings = res;
        _loading = false;
      });
    } catch (_) {
      setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Gāyatrī & Sandhyā Timings')),
      body: ListView(
        padding: const EdgeInsets.all(20),
        children: [
          DropdownButtonFormField<int>(
            value: _selectedIdx,
            decoration: InputDecoration(
              labelText: 'Sacred Location',
              filled: true,
              fillColor: Colors.white,
              border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
            ),
            items: List.generate(
              _sacredLocations.length,
              (i) => DropdownMenuItem(value: i, child: Text(_sacredLocations[i]['name'] as String)),
            ),
            onChanged: (val) {
              if (val != null) {
                _selectedIdx = val;
                _loadTimings();
              }
            },
          ),
          const SizedBox(height: 18),
          if (_loading)
            const Center(child: Padding(padding: EdgeInsets.all(32), child: CircularProgressIndicator()))
          else if (_timings == null)
            const Card(
              child: Padding(
                padding: EdgeInsets.all(16),
                child: Text('Unable to compute solar Gāyatrī timings. Ensure backend server is running.'),
              ),
            )
          else
            Card(
              child: Padding(
                padding: const EdgeInsets.all(20),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Date: ${_timings!.date} (${_timings!.timezone})',
                      style: GoogleFonts.notoSerif(
                        fontSize: 16,
                        fontWeight: FontWeight.w600,
                        color: AmrtavaniTheme.forestGreen,
                      ),
                    ),
                    const Divider(height: 24),
                    _row('Brāhma Muhūrta Starts', _timings!.brahmaMuhurtaStart),
                    _row('Sunrise (Sūryodaya)', _timings!.sunrise),
                    _row('Prātaḥ Sandhyā (Morning)', _timings!.pratahSandhyaWindow),
                    _row('Solar Noon (Abhijit)', _timings!.solarNoon),
                    _row('Madhyāhna Sandhyā (Noon)', _timings!.madhyahnaSandhyaWindow),
                    _row('Sunset (Sūryāsta)', _timings!.sunset),
                    _row('Sāyaṁ Sandhyā (Evening)', _timings!.sayamSandhyaWindow),
                  ],
                ),
              ),
            ),
        ],
      ),
    );
  }

  Widget _row(String label, String value) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 8),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(label, style: const TextStyle(fontWeight: FontWeight.w500)),
          Text(value, style: const TextStyle(fontWeight: FontWeight.w700, color: AmrtavaniTheme.forestGreen)),
        ],
      ),
    );
  }
}