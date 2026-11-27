import 'package:flutter/material.dart';
import '../services/mobile_storage.dart';
import '../models/manufacturing_models.dart';
import '../widgets/barcode_scanner_modal.dart';

class OrdersScreen extends StatefulWidget {
  final VoidCallback onOrderSelected;
  const OrdersScreen({super.key, required this.onOrderSelected});

  @override
  State<OrdersScreen> createState() => _OrdersScreenState();
}

class _OrdersScreenState extends State<OrdersScreen> {
  final storage = MobileStorageService();
  String filter = 'ALL';

  void _openScanner() {
    BarcodeScannerModal.show(context, (orderNumber) {
      final success = storage.selectOrderByNumber(orderNumber);
      if (success) {
        widget.onOrderSelected();
      } else {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            backgroundColor: const Color(0xFF991B1B),
            content: Text('Order "$orderNumber" not found in plant queue.'),
          ),
        );
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    final filtered = storage.orders.where((o) {
      if (filter == 'ALL') return true;
      if (filter == 'RELEASED') return o.status == ProductionOrderStatus.released;
      if (filter == 'IN_PROGRESS') return o.status == ProductionOrderStatus.inProgress;
      if (filter == 'COMPLETED') return o.status == ProductionOrderStatus.completed;
      return true;
    }).toList();

    return Column(
      children: [
        // Clean Action & Filter Strip (No massive hero banner)
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 12, 16, 4),
          child: Row(
            children: [
              Expanded(
                child: SingleChildScrollView(
                  scrollDirection: Axis.horizontal,
                  child: Row(
                    children: ['ALL', 'RELEASED', 'IN_PROGRESS', 'COMPLETED'].map((st) {
                      final isSel = filter == st;
                      return Padding(
                        padding: const EdgeInsets.only(right: 6),
                        child: ChoiceChip(
                          label: Text(
                            st,
                            style: TextStyle(
                              fontSize: 10,
                              fontWeight: FontWeight.bold,
                              color: isSel ? Colors.black : const Color(0xFF94A3B8),
                            ),
                          ),
                          selected: isSel,
                          selectedColor: const Color(0xFF38BDF8),
                          backgroundColor: const Color(0xFF1E293B),
                          padding: const EdgeInsets.symmetric(horizontal: 4),
                          visualDensity: VisualDensity.compact,
                          onSelected: (_) => setState(() => filter = st),
                        ),
                      );
                    }).toList(),
                  ),
                ),
              ),
              const SizedBox(width: 8),
              // Compact Scan Button
              IconButton.filledTonal(
                icon: const Icon(Icons.qr_code_scanner, size: 18),
                tooltip: 'Scan Traveler Barcode',
                style: IconButton.styleFrom(
                  backgroundColor: const Color(0xFF1E293B),
                  foregroundColor: const Color(0xFF38BDF8),
                ),
                onPressed: _openScanner,
              ),
            ],
          ),
        ),

        // Orders List
        Expanded(
          child: ListView.builder(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
            itemCount: filtered.length,
            itemBuilder: (ctx, idx) {
              final order = filtered[idx];
              final isCurrent = storage.activeOrderId == order.id;

              return Container(
                margin: const EdgeInsets.only(bottom: 10),
                padding: const EdgeInsets.all(14),
                decoration: BoxDecoration(
                  color: const Color(0xFF0F172A),
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(
                    color: isCurrent ? const Color(0xFF38BDF8) : const Color(0xFF1E293B),
                    width: isCurrent ? 1.5 : 1.0,
                  ),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Row(
                          children: [
                            Text(
                              order.orderNumber,
                              style: const TextStyle(fontSize: 15, fontWeight: FontWeight.bold, color: Colors.white),
                            ),
                            if (isCurrent) ...[
                              const SizedBox(width: 6),
                              Container(
                                padding: const EdgeInsets.symmetric(horizontal: 5, vertical: 1),
                                decoration: BoxDecoration(
                                  color: const Color(0x3310B981),
                                  borderRadius: BorderRadius.circular(4),
                                ),
                                child: const Text(
                                  'MOUNTED',
                                  style: TextStyle(fontSize: 8, fontWeight: FontWeight.bold, color: Color(0xFF10B981)),
                                ),
                              ),
                            ],
                          ],
                        ),
                        Text(
                          order.status.name.toUpperCase(),
                          style: TextStyle(
                            fontSize: 10,
                            fontWeight: FontWeight.bold,
                            color: order.status == ProductionOrderStatus.completed
                                ? const Color(0xFF10B981)
                                : const Color(0xFF38BDF8),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 3),
                    Text(order.productName, style: const TextStyle(fontSize: 12, color: Color(0xFF94A3B8))),
                    const SizedBox(height: 8),
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text(
                          'Batch: ${order.batchLotNumber}',
                          style: const TextStyle(fontSize: 10, color: Color(0xFF64748B)),
                        ),
                        Text(
                          '${order.completedQuantity} / ${order.targetQuantity} pcs',
                          style: const TextStyle(fontSize: 11, fontWeight: FontWeight.bold, color: Colors.white),
                        ),
                      ],
                    ),
                    const SizedBox(height: 6),
                    ClipRRect(
                      borderRadius: BorderRadius.circular(2),
                      child: LinearProgressIndicator(
                        value: (order.targetQuantity > 0) ? (order.completedQuantity / order.targetQuantity) : 0,
                        backgroundColor: const Color(0xFF1E293B),
                        valueColor: AlwaysStoppedAnimation<Color>(
                          order.status == ProductionOrderStatus.completed
                              ? const Color(0xFF10B981)
                              : const Color(0xFF38BDF8),
                        ),
                        minHeight: 4,
                      ),
                    ),
                    const SizedBox(height: 10),
                    SizedBox(
                      width: double.infinity,
                      height: 34,
                      child: OutlinedButton(
                        style: OutlinedButton.styleFrom(
                          backgroundColor: isCurrent ? const Color(0xFF1E293B) : Colors.transparent,
                          foregroundColor: isCurrent ? const Color(0xFF38BDF8) : Colors.white,
                          side: BorderSide(color: isCurrent ? const Color(0xFF38BDF8) : const Color(0xFF334155)),
                          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
                          padding: EdgeInsets.zero,
                        ),
                        onPressed: () {
                          storage.activeOrderId = order.id;
                          widget.onOrderSelected();
                        },
                        child: Text(
                          isCurrent ? 'Active on Terminal' : 'Mount to Terminal Workstation',
                          style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w600),
                        ),
                      ),
                    ),
                  ],
                ),
              );
            },
          ),
        ),
      ],
    );
  }
}
