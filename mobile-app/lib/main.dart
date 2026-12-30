import 'package:flutter/material.dart';
import 'screens/library_screen.dart';
import 'screens/panchang_screen.dart';
import 'screens/saved_screen.dart';
import 'screens/today_screen.dart';
import 'services/api_service.dart';
import 'theme/app_theme.dart';

void main() {
  runApp(const AmrtavaniApp());
}

class AmrtavaniApp extends StatelessWidget {
  const AmrtavaniApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'AMṚTA VĀṆĪ (अमृत वाणी)',
      debugShowCheckedModeBanner: false,
      theme: AmrtavaniTheme.lightTheme,
      home: const HomeShell(),
    );
  }
}

class HomeShell extends StatefulWidget {
  const HomeShell({super.key});

  @override
  State<HomeShell> createState() => _HomeShellState();
}

class _HomeShellState extends State<HomeShell> {
  final AmrtavaniApiService _api = AmrtavaniApiService();
  int _index = 0;

  @override
  Widget build(BuildContext context) {
    final screens = [
      TodayScreen(api: _api),
      LibraryScreen(api: _api),
      PanchangScreen(api: _api),
      SavedScreen(api: _api),
    ];

    return Scaffold(
      body: screens[_index],
      bottomNavigationBar: NavigationBar(
        selectedIndex: _index,
        onDestinationSelected: (i) => setState(() => _index = i),
        backgroundColor: Colors.white,
        destinations: const [
          NavigationDestination(icon: Icon(Icons.wb_sunny_outlined), selectedIcon: Icon(Icons.wb_sunny), label: 'Today'),
          NavigationDestination(icon: Icon(Icons.menu_book_outlined), selectedIcon: Icon(Icons.menu_book), label: 'Archive'),
          NavigationDestination(icon: Icon(Icons.access_time_outlined), selectedIcon: Icon(Icons.access_time_filled), label: 'Gāyatrī'),
          NavigationDestination(icon: Icon(Icons.bookmark_border), selectedIcon: Icon(Icons.bookmark), label: 'Saved'),
        ],
      ),
    );
  }
}