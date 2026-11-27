import 'package:flutter/material.dart';
import '../services/mobile_storage.dart';

class BOMScreen extends StatefulWidget {
  const BOMScreen({super.key});

  @override
  State<BOMScreen> createState() => _BOMScreenState();
}

class _BOMScreenState extends State<BOMScreen> {
  int batchSize = 100;

  @override
  Widget build(BuildContext context) {
    final storage = MobileStorageService();
    final bom = storage.gearBOM;
    final activeOrder = storage.activeOrder;

    int shortageCount = 0;
    for (final comp in bom) {
      final req = (comp.quantityPerUnit * batchSize) * (1 + comp.scrapPercentage / 100);
      final avail = storage.getAvailableStock(comp.componentItemId);
      if (avail < req) shortageCount++;
    }

    return SingleChildScrollView(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // BOM Header Strip
          Container(
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(
              color: const Color(0xFF0F172A),
              borderRadius: BorderRadius.circular(12),
              border: Border.all(color: const Color(0xFF1E293B)),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(
                      activeOrder?.productSku ?? 'BOM-GEAR-REV-B',
                      style: const TextStyle(fontSize: 14, fontWeight: FontWeight.bold, color: Colors.white),
                    ),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                      decoration: BoxDecoration(
                        color: shortageCount > 0 ? const Color(0x26F43F5E) : const Color(0x2610B981),
                        borderRadius: BorderRadius.circular(4),
                      ),
                      child: Text(
                        shortageCount > 0 ? '$shortageCount SHORTAGE' : 'MATERIALS READY',
                        style: TextStyle(
                          fontSize: 9,
                          fontWeight: FontWeight.bold,
                          color: shortageCount > 0 ? const Color(0xFFF43F5E) : const Color(0xFF10B981),
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 3),
                Text(
                  activeOrder?.productName ?? 'Industrial Helical Gear (Module 4, 32T)',
                  style: const TextStyle(fontSize: 12, color: Color(0xFF94A3B8)),
                ),
                const SizedBox(height: 12),
                // Batch Stepper Bar
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(
                      'Batch Explosion: $batchSize pcs',
                      style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: Color(0xFF38BDF8)),
                    ),
                    Row(
                      children: [
                        IconButton(
                          padding: EdgeInsets.zero,
                          constraints: const BoxConstraints(),
                          icon: const Icon(Icons.remove_circle_outline, size: 20, color: Color(0xFF94A3B8)),
                          onPressed: () {
                            if (batchSize > 25) setState(() => batchSize -= 25);
                          },
                        ),
                        const SizedBox(width: 14),
                        IconButton(
                          padding: EdgeInsets.zero,
                          constraints: const BoxConstraints(),
                          icon: const Icon(Icons.add_circle_outline, size: 20, color: Color(0xFF38BDF8)),
                          onPressed: () {
                            setState(() => batchSize += 25);
                          },
                        ),
                      ],
                    ),
                  ],
                ),
              ],
            ),
          ),
          const SizedBox(height: 14),

          const Text(
            'BATCH REQUIREMENTS VS. YARD STOCK',
            style: TextStyle(
              fontSize: 10,
              fontWeight: FontWeight.bold,
              letterSpacing: 0.8,
              color: Color(0xFF64748B),
            ),
          ),
          const SizedBox(height: 8),

          ...bom.map((comp) {
            final requiredGross = (comp.quantityPerUnit * batchSize) * (1 + comp.scrapPercentage / 100);
            final available = storage.getAvailableStock(comp.componentItemId);
            final isShort = available < requiredGross;

            return Container(
              margin: const EdgeInsets.only(bottom: 8),
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: const Color(0xFF0F172A),
                borderRadius: BorderRadius.circular(10),
                border: Border.all(
                  color: isShort ? const Color(0x66F43F5E) : const Color(0xFF1E293B),
                ),
              ),
              child: Row(
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          comp.componentName,
                          style: const TextStyle(fontSize: 12, fontWeight: FontWeight.bold, color: Colors.white),
                        ),
                        const SizedBox(height: 2),
                        Text(
                          '${comp.sku} • ${comp.quantityPerUnit} ${comp.uom}/pc (+${comp.scrapPercentage}% scrap)',
                          style: const TextStyle(fontSize: 10, color: Color(0xFF64748B)),
                        ),
                        const SizedBox(height: 3),
                        Text(
                          'In Yard: ${available.toStringAsFixed(1)} ${comp.uom}',
                          style: TextStyle(
                            fontSize: 10,
                            fontWeight: FontWeight.w600,
                            color: isShort ? const Color(0xFFF43F5E) : const Color(0xFF10B981),
                          ),
                        ),
                      ],
                    ),
                  ),
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.end,
                    children: [
                      Text(
                        '${requiredGross.toStringAsFixed(1)} ${comp.uom}',
                        style: TextStyle(
                          fontSize: 13,
                          fontWeight: FontWeight.w700,
                          color: isShort ? const Color(0xFFF43F5E) : const Color(0xFF38BDF8),
                          fontFamily: 'monospace',
                        ),
                      ),
                      Text(
                        isShort ? 'SHORT ${(requiredGross - available).toStringAsFixed(1)}' : 'OK',
                        style: TextStyle(
                          fontSize: 9,
                          fontWeight: FontWeight.bold,
                          color: isShort ? const Color(0xFFF43F5E) : const Color(0xFF10B981),
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            );
          }),
        ],
      ),
    );
  }
}
