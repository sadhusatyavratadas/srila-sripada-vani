class QuotationModel {
  final String id;
  final String exactQuote;
  final String originalLanguage;
  final String? englishTranslation;
  final String? contextualNote;
  final String? pageReference;
  final String sourceTitle;
  final String sourceInstitution;
  final String? recordedDate;
  final String? locationRecorded;
  final String attributionText;

  QuotationModel({
    required this.id,
    required this.exactQuote,
    required this.originalLanguage,
    this.englishTranslation,
    this.contextualNote,
    this.pageReference,
    required this.sourceTitle,
    required this.sourceInstitution,
    this.recordedDate,
    this.locationRecorded,
    required this.attributionText,
  });

  factory QuotationModel.fromJson(Map<String, dynamic> json) {
    return QuotationModel(
      id: json['id']?.toString() ?? '',
      exactQuote: json['exactQuote'] ?? '',
      originalLanguage: json['originalLanguage'] ?? 'en',
      englishTranslation: json['englishTranslation'],
      contextualNote: json['contextualNote'],
      pageReference: json['pageReference'],
      sourceTitle: json['sourceTitle'] ?? 'Primary Archive',
      sourceInstitution: json['sourceInstitution'] ?? 'Bhaktivedanta Institute',
      recordedDate: json['recordedDate']?.toString(),
      locationRecorded: json['locationRecorded'],
      attributionText: json['attributionText'] ?? '',
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'exactQuote': exactQuote,
        'originalLanguage': originalLanguage,
        'englishTranslation': englishTranslation,
        'contextualNote': contextualNote,
        'pageReference': pageReference,
        'sourceTitle': sourceTitle,
        'sourceInstitution': sourceInstitution,
        'recordedDate': recordedDate,
        'locationRecorded': locationRecorded,
        'attributionText': attributionText,
      };
}

class GayatriTimingsModel {
  final String date;
  final String timezone;
  final String sunrise;
  final String solarNoon;
  final String sunset;
  final String brahmaMuhurtaStart;
  final String pratahSandhyaWindow;
  final String madhyahnaSandhyaWindow;
  final String sayamSandhyaWindow;

  GayatriTimingsModel({
    required this.date,
    required this.timezone,
    required this.sunrise,
    required this.solarNoon,
    required this.sunset,
    required this.brahmaMuhurtaStart,
    required this.pratahSandhyaWindow,
    required this.madhyahnaSandhyaWindow,
    required this.sayamSandhyaWindow,
  });

  factory GayatriTimingsModel.fromJson(Map<String, dynamic> json) {
    return GayatriTimingsModel(
      date: json['date'] ?? '',
      timezone: json['timezone'] ?? '',
      sunrise: json['sunrise'] ?? '',
      solarNoon: json['solarNoon'] ?? '',
      sunset: json['sunset'] ?? '',
      brahmaMuhurtaStart: json['brahmaMuhurtaStart'] ?? '',
      pratahSandhyaWindow: json['pratahSandhyaWindow'] ?? '',
      madhyahnaSandhyaWindow: json['madhyahnaSandhyaWindow'] ?? '',
      sayamSandhyaWindow: json['sayamSandhyaWindow'] ?? '',
    );
  }
}