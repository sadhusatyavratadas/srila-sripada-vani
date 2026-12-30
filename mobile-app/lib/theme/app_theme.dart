import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

class AmrtavaniTheme {
  static const Color forestGreen = Color(0xFF1B4332);
  static const Color warmCream = Color(0xFFFAF6EE);
  static const Color antiqueGold = Color(0xFFB68D40);
  static const Color lotusSaffron = Color(0xFFD97724);
  static const Color charcoal = Color(0xFF222624);
  static const Color mutedSlate = Color(0xFF5A635E);

  static ThemeData get lightTheme {
    return ThemeData(
      useMaterial3: true,
      scaffoldBackgroundColor: warmCream,
      colorScheme: ColorScheme.fromSeed(
        seedColor: forestGreen,
        primary: forestGreen,
        secondary: antiqueGold,
        surface: warmCream,
      ),
      appBarTheme: AppBarTheme(
        backgroundColor: forestGreen,
        foregroundColor: warmCream,
        centerTitle: true,
        elevation: 0,
        titleTextStyle: GoogleFonts.notoSerif(
          fontSize: 18,
          fontWeight: FontWeight.w600,
          color: warmCream,
          letterSpacing: 0.8,
        ),
      ),
      cardTheme: CardThemeData(
        color: Colors.white,
        elevation: 1,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(16),
          side: BorderSide(color: antiqueGold.withValues(alpha: 0.35), width: 1),
        ),
      ),
      textTheme: GoogleFonts.notoSansTextTheme().apply(
        bodyColor: charcoal,
        displayColor: forestGreen,
      ),
    );
  }
}