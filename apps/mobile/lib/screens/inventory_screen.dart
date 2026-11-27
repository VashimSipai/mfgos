import 'package:flutter/material.dart';
import '../services/mobile_storage.dart';
import '../models/manufacturing_models.dart';

class InventoryScreen extends StatefulWidget {
  const InventoryScreen({super.key});

  @override
  State<InventoryScreen> createState() => _InventoryScreenState();
}

class _InventoryScreenState extends State<InventoryScreen> {
  final storage = MobileStorageService();
  String _searchQuery = '';
  bool _lowStockOnly = false;

  void _showAdjustSheet(WarehouseStock stock, Item item) {
    showModalBottomSheet(
      context: context,
      backgroundColor: Colors.transparent,
      builder: (ctx) {
        return Container(
          padding: const EdgeInsets.fromLTRB(20, 16, 20, 24),
          decoration: const BoxDecoration(
            color: Color(0xFF0F172A),
            borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
            border: Border(top: BorderSide(color: Color(0xFF38BDF8), width: 2)),
          ),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                item.sku,
                style: const TextStyle(fontSize: 11, fontFamily: 'monospace', fontWeight: FontWeight.bold, color: Color(0xFF38BDF8)),
              ),
              const SizedBox(height: 2),
              Text(
                item.name,
                style: const TextStyle(fontSize: 15, fontWeight: FontWeight.bold, color: Colors.white),
              ),
              const SizedBox(height: 4),
              Text(
                'Current Balance: ${stock.currentQuantity} ${item.uom} • ${stock.warehouseName}',
                style: const TextStyle(fontSize: 12, color: Color(0xFF94A3B8)),
              ),
              const SizedBox(height: 18),
              Row(
                children: [
                  Expanded(
                    child: SizedBox(
                      height: 48,
                      child: ElevatedButton.icon(
                        style: ElevatedButton.styleFrom(
                          backgroundColor: const Color(0xFF10B981),
                          foregroundColor: const Color(0xFF042F1A),
                          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                        ),
                        icon: const Icon(Icons.add_box_outlined, size: 18),
                        label: Text('+10 ${item.uom} Receive', style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 12)),
                        onPressed: () {
                          storage.adjustStock(stock.id, 10, 'Mobile Quick Receipt (+10)');
                          Navigator.pop(ctx);
                          setState(() {});
                          ScaffoldMessenger.of(context).showSnackBar(
                            SnackBar(
                              backgroundColor: const Color(0xFF0F172A),
                              content: Text(
                                storage.isOnline
                                    ? 'Received +10 ${item.uom} of ${item.sku}.'
                                    : 'Offline: Queued +10 ${item.uom} receipt.',
                                style: const TextStyle(color: Colors.white, fontSize: 12),
                              ),
                              duration: const Duration(seconds: 2),
                            ),
                          );
                        },
                      ),
                    ),
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: SizedBox(
                      height: 48,
                      child: ElevatedButton.icon(
                        style: ElevatedButton.styleFrom(
                          backgroundColor: const Color(0xFF1E293B),
                          foregroundColor: const Color(0xFFF43F5E),
                          side: const BorderSide(color: Color(0x4DF43F5E)),
                          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                        ),
                        icon: const Icon(Icons.indeterminate_check_box_outlined, size: 18),
                        label: Text('-5 ${item.uom} Issue', style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 12)),
                        onPressed: () {
                          storage.adjustStock(stock.id, -5, 'Mobile Floor Issue (-5)');
                          Navigator.pop(ctx);
                          setState(() {});
                          ScaffoldMessenger.of(context).showSnackBar(
                            SnackBar(
                              backgroundColor: const Color(0xFF0F172A),
                              content: Text(
                                storage.isOnline
                                    ? 'Issued -5 ${item.uom} of ${item.sku}.'
                                    : 'Offline: Queued -5 ${item.uom} issue.',
                                style: const TextStyle(color: Colors.white, fontSize: 12),
                              ),
                              duration: const Duration(seconds: 2),
                            ),
                          );
                        },
                      ),
                    ),
                  ),
                ],
              ),
            ],
          ),
        );
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    final filtered = storage.stocks.where((stock) {
      final item = storage.items.firstWhere(
        (i) => i.id == stock.itemId,
        orElse: () => storage.items.first,
      );
      final isLow = stock.currentQuantity <= item.safetyStock;
      if (_lowStockOnly && !isLow) return false;
      if (_searchQuery.isNotEmpty) {
        final q = _searchQuery.toLowerCase();
        return item.name.toLowerCase().contains(q) || item.sku.toLowerCase().contains(q);
      }
      return true;
    }).toList();

    return Column(
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 12, 16, 6),
          child: Row(
            children: [
              Expanded(
                child: SizedBox(
                  height: 38,
                  child: TextField(
                    style: const TextStyle(color: Colors.white, fontSize: 12),
                    onChanged: (val) => setState(() => _searchQuery = val),
                    decoration: InputDecoration(
                      hintText: 'Search SKU or item...',
                      hintStyle: const TextStyle(color: Color(0xFF64748B), fontSize: 12),
                      prefixIcon: const Icon(Icons.search, size: 16, color: Color(0xFF64748B)),
                      filled: true,
                      fillColor: const Color(0xFF0F172A),
                      contentPadding: EdgeInsets.zero,
                      border: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(8),
                        borderSide: const BorderSide(color: Color(0xFF1E293B)),
                      ),
                      enabledBorder: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(8),
                        borderSide: const BorderSide(color: Color(0xFF1E293B)),
                      ),
                    ),
                  ),
                ),
              ),
              const SizedBox(width: 8),
              FilterChip(
                label: const Text('Low Stock', style: TextStyle(fontSize: 11, fontWeight: FontWeight.bold)),
                selected: _lowStockOnly,
                selectedColor: const Color(0x33F43F5E),
                checkmarkColor: const Color(0xFFF43F5E),
                backgroundColor: const Color(0xFF0F172A),
                side: BorderSide(color: _lowStockOnly ? const Color(0xFFF43F5E) : const Color(0xFF1E293B)),
                labelStyle: TextStyle(color: _lowStockOnly ? const Color(0xFFF43F5E) : const Color(0xFF94A3B8)),
                onSelected: (val) => setState(() => _lowStockOnly = val),
              ),
            ],
          ),
        ),
        Expanded(
          child: ListView.builder(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 6),
            itemCount: filtered.length,
            itemBuilder: (ctx, idx) {
              final stock = filtered[idx];
              final item = storage.items.firstWhere(
                (i) => i.id == stock.itemId,
                orElse: () => storage.items.first,
              );
              final isLowStock = stock.currentQuantity <= item.safetyStock;

              return GestureDetector(
                onTap: () => _showAdjustSheet(stock, item),
                child: Container(
                  margin: const EdgeInsets.only(bottom: 10),
                  padding: const EdgeInsets.all(14),
                  decoration: BoxDecoration(
                    color: const Color(0xFF0F172A),
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(
                      color: isLowStock ? const Color(0x66F43F5E) : const Color(0xFF1E293B),
                    ),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                            decoration: BoxDecoration(
                              color: const Color(0xFF1E293B),
                              borderRadius: BorderRadius.circular(4),
                            ),
                            child: Text(
                              item.sku,
                              style: const TextStyle(
                                fontSize: 10,
                                fontFamily: 'monospace',
                                color: Color(0xFF38BDF8),
                                fontWeight: FontWeight.bold,
                              ),
                            ),
                          ),
                          Row(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              if (isLowStock) ...[
                                const Icon(Icons.warning_amber, size: 12, color: Color(0xFFF43F5E)),
                                const SizedBox(width: 4),
                                const Text(
                                  'LOW STOCK',
                                  style: TextStyle(fontSize: 9, fontWeight: FontWeight.bold, color: Color(0xFFF43F5E)),
                                ),
                                const SizedBox(width: 8),
                              ],
                              const Text(
                                'TAP TO ADJUST',
                                style: TextStyle(fontSize: 9, color: Color(0xFF64748B), fontWeight: FontWeight.w600),
                              ),
                            ],
                          ),
                        ],
                      ),
                      const SizedBox(height: 6),
                      Text(
                        item.name,
                        style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: Colors.white),
                      ),
                      const SizedBox(height: 8),
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Text(
                            'Yard: ${stock.warehouseName}',
                            style: const TextStyle(fontSize: 10, color: Color(0xFF64748B)),
                          ),
                          Text(
                            '${stock.currentQuantity} ${item.uom}',
                            style: TextStyle(
                              fontSize: 16,
                              fontWeight: FontWeight.w800,
                              color: isLowStock ? const Color(0xFFF43F5E) : const Color(0xFF10B981),
                              fontFamily: 'monospace',
                            ),
                          ),
                        ],
                      ),
                    ],
                  ),
                ),
              );
            },
          ),
        ),
      ],
    );
  }
}
