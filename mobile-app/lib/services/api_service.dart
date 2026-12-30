import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';
import '../models/devotional_models.dart';

class AmrtavaniApiService {
  static const String _baseUrlKey = 'amrtavani_api_base_url';
  static const String _savedQuotesKey = 'amrtavani_saved_quotes';

  static String get defaultBaseUrl {
    if (kIsWeb) return 'http://localhost:8080';
    if (defaultTargetPlatform == TargetPlatform.android) {
      return 'http://10.0.2.2:8080';
    }
    return 'http://localhost:8080';
  }

  Future<String> getBaseUrl() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString(_baseUrlKey) ?? defaultBaseUrl;
  }

  Future<void> setBaseUrl(String url) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_baseUrlKey, url.trim());
  }

  Future<List>> fetchCategories() async {
    final base = await getBaseUrl();
    final res = await http.get(Uri.parse('$base/api/v1/public/categories'));
    if (res.statusCode != 200) return [];
    final List<dynamic> list = jsonDecode(utf8.decode(res.bodyBytes));
    return list.cast>();
  }

  Future<List<QuotationModel>> fetchPublishedQuotations({String? query}) async {
    final base = await getBaseUrl();
    final uri = Uri.parse('$base/api/v1/public/quotations').replace(
      queryParameters: {
        if (query != null && query.trim().isNotEmpty) 'q': query.trim(),
        'size': '30',
      },
    );
    final res = await http.get(uri);
    if (res.statusCode != 200) {
      throw Exception('Failed to load quotations (${res.statusCode})');
    }
    final data = jsonDecode(utf8.decode(res.bodyBytes)) as Map<String, dynamic>;
    final content = (data['content'] as List<dynamic>? ?? []);
    return content
        .map((e) => QuotationModel.fromJson(e as Map<String, dynamic>))
        .toList();
  }

  Future<QuotationModel?> fetchTodaysQuotation() async {
    final base = await getBaseUrl();
    final todayRes = await http.get(Uri.parse('$base/api/v1/public/today'));
    if (todayRes.statusCode == 200) {
      final data = jsonDecode(utf8.decode(todayRes.bodyBytes)) as Map<String, dynamic>;
      if (data['quotation'] != null) {
        return QuotationModel.fromJson(data['quotation'] as Map<String, dynamic>);
      }
    }
    final list = await fetchPublishedQuotations();
    return list.isNotEmpty ? list.first : null;
  }

  Future<GayatriTimingsModel> fetchGayatriTimings({
    required double lat,
    required double lon,
    required String tz,
  }) async {
    final base = await getBaseUrl();
    final uri = Uri.parse('$base/api/v1/public/gayatri').replace(
      queryParameters: {
        'lat': lat.toString(),
        'lon': lon.toString(),
        'tz': tz,
      },
    );
    final res = await http.get(uri);
    if (res.statusCode != 200) {
      throw Exception('Unable to fetch Gāyatrī timings (${res.statusCode})');
    }
    return GayatriTimingsModel.fromJson(
      jsonDecode(utf8.decode(res.bodyBytes)) as Map<String, dynamic>,
    );
  }

  Future<List<QuotationModel>> getSavedQuotations() async {
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getStringList(_savedQuotesKey) ?? [];
    return raw
        .map((s) => QuotationModel.fromJson(jsonDecode(s) as Map<String, dynamic>))
        .toList();
  }

  Future<void> toggleSaveQuotation(QuotationModel quote) async {
    final prefs = await SharedPreferences.getInstance();
    final existing = await getSavedQuotations();
    final exists = existing.any((q) => q.id == quote.id);
    final updated = exists
        ? existing.where((q) => q.id != quote.id).toList()
        : [quote, ...existing];
    await prefs.setStringList(
      _savedQuotesKey,
      updated.map((q) => jsonEncode(q.toJson())).toList(),
    );
  }
}