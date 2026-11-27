import 'package:flutter/material.dart';
import '../services/mobile_storage.dart';
import '../models/manufacturing_models.dart';

class AuthScreen extends StatefulWidget {
  final VoidCallback onUserSwitched;
  const AuthScreen({super.key, required this.onUserSwitched});

  @override
  State<AuthScreen> createState() => _AuthScreenState();
}

class _AuthScreenState extends State<AuthScreen> {
  final storage = MobileStorageService();

  final List<OperatorUser> operators = [
    OperatorUser(
      id: 'usr-mateo-01',
      fullName: 'Mateo Rossi',
      role: 'CNC Machine Operator',
      plantCode: 'PLT-01',
    ),
    OperatorUser(
      id: 'usr-aris-02',
      fullName: 'Dr. Aris Thorne',
      role: 'Zeiss Quality Inspector',
      plantCode: 'PLT-01',
    ),
    OperatorUser(
      id: 'usr-sarah-03',
      fullName: 'Sarah Jenkins',
      role: 'Production Shift Supervisor',
      plantCode: 'PLT-01',
    ),
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Operator Terminal Login', style: TextStyle(fontSize: 16)),
        backgroundColor: const Color(0xFF0F172A),
      ),
      backgroundColor: const Color(0xFF090D16),
      body: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'SELECT ACTIVE OPERATOR BADGE',
              style: TextStyle(fontSize: 11, fontWeight: FontWeight.bold, color: Color(0xFF64748B), letterSpacing: 0.8),
            ),
            const SizedBox(height: 12),
            ...operators.map((op) {
              final isCurrent = storage.currentUser.id == op.id;
              return Container(
                margin: const EdgeInsets.only(bottom: 12),
                child: ListTile(
                  tileColor: const Color(0xFF0F172A),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(12),
                    side: BorderSide(
                      color: isCurrent ? const Color(0xFF38BDF8) : const Color(0xFF1E293B),
                    ),
                  ),
                  leading: CircleAvatar(
                    backgroundColor: isCurrent ? const Color(0xFF0284C7) : const Color(0xFF1E293B),
                    child: Text(
                      op.fullName.substring(0, 2).toUpperCase(),
                      style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold),
                    ),
                  ),
                  title: Text(op.fullName, style: const TextStyle(fontWeight: FontWeight.bold, color: Colors.white)),
                  subtitle: Text('${op.role} • ${op.plantCode}', style: const TextStyle(fontSize: 12, color: Color(0xFF94A3B8))),
                  trailing: isCurrent ? const Icon(Icons.check_circle, color: Color(0xFF38BDF8)) : null,
                  onTap: () {
                    setState(() {
                      storage.currentUser = op;
                    });
                    widget.onUserSwitched();
                    Navigator.pop(context);
                  },
                ),
              );
            }),
          ],
        ),
      ),
    );
  }
}
