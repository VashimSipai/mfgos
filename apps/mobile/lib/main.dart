import 'package:flutter/material.dart';
import 'services/mobile_storage.dart';
import 'screens/terminal_screen.dart';
import 'screens/orders_screen.dart';
import 'screens/inventory_screen.dart';
import 'screens/bom_screen.dart';
import 'screens/auth_screen.dart';
import 'widgets/barcode_scanner_modal.dart';

void main() {
  runApp(const MfgosMobileApp());
}

class MfgosMobileApp extends StatelessWidget {
  const MfgosMobileApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'MFGOS Factory Terminal',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        useMaterial3: true,
        brightness: Brightness.dark,
        colorScheme: const ColorScheme.dark(
          primary: Color(0xFF38BDF8),
          surface: Color(0xFF0F172A),
          error: Color(0xFFF43F5E),
        ),
        scaffoldBackgroundColor: const Color(0xFF090D16),
        appBarTheme: const AppBarTheme(
          backgroundColor: Color(0xFF0F172A),
          elevation: 0,
          centerTitle: false,
        ),
      ),
      home: const FactoryTerminalRoot(),
    );
  }
}

class FactoryTerminalRoot extends StatefulWidget {
  const FactoryTerminalRoot({super.key});

  @override
  State<FactoryTerminalRoot> createState() => _FactoryTerminalRootState();
}

class _FactoryTerminalRootState extends State<FactoryTerminalRoot> {
  final storage = MobileStorageService();
  int _selectedIndex = 0;

  void _refresh() {
    setState(() {});
  }

  void _openScanner() {
    BarcodeScannerModal.show(context, (orderNumber) {
      final success = storage.selectOrderByNumber(orderNumber);
      if (success) {
        setState(() {
          _selectedIndex = 0;
        });
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            backgroundColor: const Color(0xFF0F172A),
            content: Row(
              children: [
                const Icon(Icons.check_circle, color: Color(0xFF10B981), size: 16),
                const SizedBox(width: 8),
                Text(
                  'Traveler $orderNumber mounted.',
                  style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 13),
                ),
              ],
            ),
            duration: const Duration(seconds: 2),
          ),
        );
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    final titles = [
      'Shop Terminal',
      'Work Orders',
      'Inventory Yard',
      'BOM Recipes',
    ];

    return Scaffold(
      appBar: AppBar(
        title: Row(
          children: [
            Container(
              padding: const EdgeInsets.all(5),
              decoration: BoxDecoration(
                color: const Color(0xFF0284C7),
                borderRadius: BorderRadius.circular(6),
              ),
              child: const Icon(Icons.precision_manufacturing, size: 16, color: Colors.white),
            ),
            const SizedBox(width: 8),
            Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  titles[_selectedIndex],
                  style: const TextStyle(fontSize: 14, fontWeight: FontWeight.bold, color: Colors.white),
                ),
                Text(
                  '${storage.currentUser.fullName} • ${storage.currentUser.plantCode}',
                  style: const TextStyle(fontSize: 10, color: Color(0xFF94A3B8)),
                ),
              ],
            ),
          ],
        ),
        actions: [
          // Optical Scanner Trigger
          IconButton(
            icon: const Icon(Icons.qr_code_scanner, color: Color(0xFF38BDF8), size: 20),
            tooltip: 'Optical Scanner',
            onPressed: _openScanner,
          ),

          // Operator Switcher
          IconButton(
            icon: const Icon(Icons.account_circle, color: Color(0xFF94A3B8), size: 20),
            tooltip: 'Switch Operator',
            onPressed: () {
              Navigator.push(
                context,
                MaterialPageRoute(
                  builder: (ctx) => AuthScreen(onUserSwitched: _refresh),
                ),
              );
            },
          ),

          // Offline / Online Indicator
          IconButton(
            icon: Icon(
              storage.isOnline ? Icons.cloud_done : Icons.cloud_off,
              color: storage.isOnline ? const Color(0xFF10B981) : const Color(0xFFF59E0B),
              size: 20,
            ),
            tooltip: storage.isOnline ? 'Online' : 'Offline Mode',
            onPressed: () {
              final synced = storage.toggleOnline();
              setState(() {});
              ScaffoldMessenger.of(context).showSnackBar(
                SnackBar(
                  backgroundColor: const Color(0xFF0F172A),
                  content: Row(
                    children: [
                      Icon(
                        storage.isOnline ? Icons.cloud_done : Icons.cloud_off,
                        color: storage.isOnline ? const Color(0xFF10B981) : const Color(0xFFF59E0B),
                        size: 16,
                      ),
                      const SizedBox(width: 8),
                      Expanded(
                        child: Text(
                          storage.isOnline
                              ? (synced > 0
                                  ? 'Reconnected: Synced $synced queued transaction(s).'
                                  : 'Online: Connected to plant ledger.')
                              : 'Offline Mode: Transactions will queue locally.',
                          style: const TextStyle(color: Colors.white, fontSize: 12, fontWeight: FontWeight.w600),
                        ),
                      ),
                    ],
                  ),
                  duration: const Duration(seconds: 2),
                ),
              );
            },
          ),
          const SizedBox(width: 4),
        ],
      ),
      body: Column(
        children: [
          // Offline Indicator Banner (Only shown when actually offline)
          if (!storage.isOnline)
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 6),
              decoration: const BoxDecoration(
                color: Color(0x1AF59E0B),
                border: Border(bottom: BorderSide(color: Color(0x33F59E0B))),
              ),
              child: Row(
                children: [
                  const Icon(Icons.offline_bolt, size: 14, color: Color(0xFFFBBF24)),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Text(
                      'Offline Engine Active • ${storage.offlineQueue.length} transaction(s) queued in SQLite',
                      style: const TextStyle(fontSize: 10, fontWeight: FontWeight.w600, color: Color(0xFFFBBF24)),
                    ),
                  ),
                ],
              ),
            ),

          // Active Screen
          Expanded(
            child: IndexedStack(
              index: _selectedIndex,
              children: [
                TerminalScreen(onStateChanged: _refresh),
                OrdersScreen(
                  onOrderSelected: () {
                    setState(() => _selectedIndex = 0);
                  },
                ),
                const InventoryScreen(),
                const BOMScreen(),
              ],
            ),
          ),
        ],
      ),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _selectedIndex,
        height: 60,
        backgroundColor: const Color(0xFF0F172A),
        indicatorColor: const Color(0x2638BDF8),
        labelBehavior: NavigationDestinationLabelBehavior.alwaysShow,
        onDestinationSelected: (idx) => setState(() => _selectedIndex = idx),
        destinations: const [
          NavigationDestination(
            icon: Icon(Icons.touch_app_outlined, size: 18),
            selectedIcon: Icon(Icons.touch_app, color: Color(0xFF38BDF8), size: 18),
            label: 'Terminal',
          ),
          NavigationDestination(
            icon: Icon(Icons.list_alt_outlined, size: 18),
            selectedIcon: Icon(Icons.list_alt, color: Color(0xFF38BDF8), size: 18),
            label: 'Orders',
          ),
          NavigationDestination(
            icon: Icon(Icons.inventory_2_outlined, size: 18),
            selectedIcon: Icon(Icons.inventory_2, color: Color(0xFF38BDF8), size: 18),
            label: 'Inventory',
          ),
          NavigationDestination(
            icon: Icon(Icons.layers_outlined, size: 18),
            selectedIcon: Icon(Icons.layers, color: Color(0xFF38BDF8), size: 18),
            label: 'BOM',
          ),
        ],
      ),
    );
  }
}
