import 'package:flutter/material.dart';
import '../services/mobile_storage.dart';
import '../models/manufacturing_models.dart';
import '../widgets/barcode_scanner_modal.dart';

class TerminalScreen extends StatefulWidget {
  final VoidCallback onStateChanged;
  const TerminalScreen({super.key, required this.onStateChanged});

  @override
  State<TerminalScreen> createState() => _TerminalScreenState();
}

class _TerminalScreenState extends State<TerminalScreen> {
  final storage = MobileStorageService();
  String selectedDefectReason = 'TOOL_WEAR';
  final TextEditingController _defectNotesCtrl = TextEditingController();
  bool _showOperationChecklist = false;

  @override
  void dispose() {
    _defectNotesCtrl.dispose();
    super.dispose();
  }

  void _openBarcodeScanner() {
    BarcodeScannerModal.show(context, (orderNumber) {
      final success = storage.selectOrderByNumber(orderNumber);
      if (success) {
        widget.onStateChanged();
        setState(() {});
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

  void _showScrapBottomSheet() {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (ctx) {
        return StatefulBuilder(
          builder: (context, setModalState) {
            return Container(
              padding: EdgeInsets.only(
                left: 20,
                right: 20,
                top: 16,
                bottom: MediaQuery.of(context).viewInsets.bottom + 20,
              ),
              decoration: const BoxDecoration(
                color: Color(0xFF0F172A),
                borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
                border: Border(
                  top: BorderSide(color: Color(0xFFF43F5E), width: 2),
                ),
              ),
              child: SingleChildScrollView(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Center(
                      child: Container(
                        width: 36,
                        height: 4,
                        margin: const EdgeInsets.only(bottom: 14),
                        decoration: BoxDecoration(
                          color: const Color(0xFF334155),
                          borderRadius: BorderRadius.circular(2),
                        ),
                      ),
                    ),
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        const Text(
                          'DEFECT CLASSIFICATION',
                          style: TextStyle(
                            fontSize: 13,
                            fontWeight: FontWeight.w800,
                            color: Colors.white,
                            letterSpacing: 0.5,
                          ),
                        ),
                        IconButton(
                          padding: EdgeInsets.zero,
                          constraints: const BoxConstraints(),
                          icon: const Icon(Icons.close, color: Colors.white70, size: 20),
                          onPressed: () => Navigator.pop(ctx),
                        ),
                      ],
                    ),
                    const SizedBox(height: 12),

                    // Defect Category Options
                    _defectOptionTile(
                      key: 'TOOL_WEAR',
                      title: 'Tool Wear / Carbide Fracture',
                      icon: Icons.broken_image_outlined,
                      current: selectedDefectReason,
                      onTap: () => setModalState(() => selectedDefectReason = 'TOOL_WEAR'),
                    ),
                    _defectOptionTile(
                      key: 'DIMENSION_OUT_OF_SPEC',
                      title: 'Dimension Out of Spec (> ±0.015mm)',
                      icon: Icons.straighten_outlined,
                      current: selectedDefectReason,
                      onTap: () => setModalState(() => selectedDefectReason = 'DIMENSION_OUT_OF_SPEC'),
                    ),
                    _defectOptionTile(
                      key: 'SURFACE_DEFECT',
                      title: 'Surface Defect / Chatter Marks',
                      icon: Icons.waves_outlined,
                      current: selectedDefectReason,
                      onTap: () => setModalState(() => selectedDefectReason = 'SURFACE_DEFECT'),
                    ),
                    _defectOptionTile(
                      key: 'MATERIAL_POROSITY',
                      title: 'Material Porosity / Raw Stock Flaw',
                      icon: Icons.grain_outlined,
                      current: selectedDefectReason,
                      onTap: () => setModalState(() => selectedDefectReason = 'MATERIAL_POROSITY'),
                    ),
                    _defectOptionTile(
                      key: 'OPERATOR_ERROR',
                      title: 'Setup Misalignment / Clamping Offset',
                      icon: Icons.warning_amber_rounded,
                      current: selectedDefectReason,
                      onTap: () => setModalState(() => selectedDefectReason = 'OPERATOR_ERROR'),
                    ),

                    const SizedBox(height: 12),
                    TextField(
                      controller: _defectNotesCtrl,
                      style: const TextStyle(color: Colors.white, fontSize: 13),
                      decoration: InputDecoration(
                        hintText: 'Optional inspector notes...',
                        hintStyle: const TextStyle(color: Color(0xFF64748B), fontSize: 12),
                        filled: true,
                        fillColor: const Color(0xFF1E293B),
                        contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                        border: OutlineInputBorder(
                          borderRadius: BorderRadius.circular(8),
                          borderSide: const BorderSide(color: Color(0xFF334155)),
                        ),
                      ),
                    ),
                    const SizedBox(height: 16),

                    SizedBox(
                      width: double.infinity,
                      height: 48,
                      child: ElevatedButton(
                        style: ElevatedButton.styleFrom(
                          backgroundColor: const Color(0xFFF43F5E),
                          foregroundColor: Colors.white,
                          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                        ),
                        onPressed: () {
                          storage.advanceStep(
                            deltaCompleted: 0,
                            deltaScrap: 1,
                            defectReason: selectedDefectReason,
                          );
                          _defectNotesCtrl.clear();
                          Navigator.pop(ctx);
                          widget.onStateChanged();
                          setState(() {});
                        },
                        child: const Text(
                          'CONFIRM SCRAP (+1 UNIT)',
                          style: TextStyle(fontWeight: FontWeight.w800, fontSize: 13),
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            );
          },
        );
      },
    );
  }

  Widget _defectOptionTile({
    required String key,
    required String title,
    required IconData icon,
    required String current,
    required VoidCallback onTap,
  }) {
    final isSelected = key == current;
    return GestureDetector(
      onTap: onTap,
      child: Container(
        margin: const EdgeInsets.only(bottom: 6),
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 9),
        decoration: BoxDecoration(
          color: isSelected ? const Color(0x26F43F5E) : const Color(0xFF1E293B),
          borderRadius: BorderRadius.circular(8),
          border: Border.all(
            color: isSelected ? const Color(0xFFF43F5E) : const Color(0xFF334155),
          ),
        ),
        child: Row(
          children: [
            Icon(
              icon,
              size: 18,
              color: isSelected ? const Color(0xFFF43F5E) : const Color(0xFF94A3B8),
            ),
            const SizedBox(width: 10),
            Expanded(
              child: Text(
                title,
                style: TextStyle(
                  fontSize: 12,
                  fontWeight: isSelected ? FontWeight.bold : FontWeight.w500,
                  color: isSelected ? Colors.white : const Color(0xFFCBD5E1),
                ),
              ),
            ),
            if (isSelected)
              const Icon(Icons.check_circle, size: 16, color: Color(0xFFF43F5E)),
          ],
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final order = storage.activeOrder;
    if (order == null) {
      return Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Icon(Icons.qr_code_scanner, size: 52, color: Color(0xFF64748B)),
            const SizedBox(height: 14),
            const Text(
              'No active order loaded.',
              style: TextStyle(color: Colors.white, fontSize: 15, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 6),
            const Text(
              'Scan traveler barcode to mount order to workstation.',
              style: TextStyle(color: Color(0xFF64748B), fontSize: 12),
            ),
            const SizedBox(height: 18),
            ElevatedButton.icon(
              style: ElevatedButton.styleFrom(
                backgroundColor: const Color(0xFF0284C7),
                foregroundColor: Colors.white,
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
              ),
              icon: const Icon(Icons.qr_code_scanner, size: 16),
              label: const Text('Scan Traveler'),
              onPressed: _openBarcodeScanner,
            ),
          ],
        ),
      );
    }

    final runningOp = order.operations.firstWhere(
      (o) => o.status == 'RUNNING',
      orElse: () => order.operations.first,
    );

    final progressRatio = (order.targetQuantity > 0)
        ? (order.completedQuantity / order.targetQuantity)
        : 0.0;

    return SingleChildScrollView(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // 1. Sleek Order Header Strip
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
                    Row(
                      children: [
                        Text(
                          order.orderNumber,
                          style: const TextStyle(
                            fontSize: 16,
                            fontWeight: FontWeight.w800,
                            color: Colors.white,
                          ),
                        ),
                        const SizedBox(width: 8),
                        GestureDetector(
                          onTap: _openBarcodeScanner,
                          child: Container(
                            padding: const EdgeInsets.all(4),
                            decoration: BoxDecoration(
                              color: const Color(0xFF1E293B),
                              borderRadius: BorderRadius.circular(6),
                            ),
                            child: const Icon(Icons.qr_code_scanner, size: 14, color: Color(0xFF38BDF8)),
                          ),
                        ),
                      ],
                    ),
                    Text(
                      '${order.completedQuantity} / ${order.targetQuantity} pcs',
                      style: const TextStyle(
                        fontSize: 13,
                        fontWeight: FontWeight.w700,
                        color: Color(0xFF10B981),
                        fontFamily: 'monospace',
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 3),
                Text(
                  order.productName,
                  style: const TextStyle(fontSize: 12, color: Color(0xFF94A3B8)),
                ),
                const SizedBox(height: 10),
                ClipRRect(
                  borderRadius: BorderRadius.circular(3),
                  child: LinearProgressIndicator(
                    value: progressRatio.clamp(0.0, 1.0),
                    backgroundColor: const Color(0xFF1E293B),
                    valueColor: const AlwaysStoppedAnimation<Color>(Color(0xFF10B981)),
                    minHeight: 5,
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 10),

          // 2. Dynamic Workstation Strip (Matches Active Routing Step)
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
            decoration: BoxDecoration(
              color: const Color(0xFF0B132B),
              borderRadius: BorderRadius.circular(8),
              border: Border.all(color: const Color(0x3338BDF8)),
            ),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Expanded(
                  child: Row(
                    children: [
                      const Icon(Icons.precision_manufacturing, size: 14, color: Color(0xFF38BDF8)),
                      const SizedBox(width: 6),
                      Flexible(
                        child: Text(
                          runningOp.workCenterName,
                          overflow: TextOverflow.ellipsis,
                          style: const TextStyle(fontSize: 11, fontWeight: FontWeight.bold, color: Colors.white),
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(width: 8),
                Text(
                  'Step ${runningOp.sequenceOrder}/${order.operations.length} • Scrap: ${order.scrapQuantity}',
                  style: const TextStyle(fontSize: 10, color: Color(0xFF94A3B8), fontFamily: 'monospace'),
                ),
              ],
            ),
          ),
          const SizedBox(height: 12),

          // 3. Active Workstation Operation Box
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
            decoration: BoxDecoration(
              color: runningOp.requiresQc ? const Color(0x14A855F7) : const Color(0x0D38BDF8),
              borderRadius: BorderRadius.circular(10),
              border: Border.all(
                color: runningOp.requiresQc ? const Color(0x66A855F7) : const Color(0x3338BDF8),
              ),
            ),
            child: Row(
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          Text(
                            runningOp.requiresQc ? 'QUALITY INSPECTION GATE' : 'ACTIVE ROUTING STEP',
                            style: TextStyle(
                              fontSize: 9,
                              fontWeight: FontWeight.bold,
                              color: runningOp.requiresQc ? const Color(0xFFC084FC) : const Color(0xFF38BDF8),
                              letterSpacing: 0.5,
                            ),
                          ),
                          if (runningOp.requiresQc) ...[
                            const SizedBox(width: 6),
                            Container(
                              padding: const EdgeInsets.symmetric(horizontal: 5, vertical: 1),
                              decoration: BoxDecoration(
                                color: const Color(0x33A855F7),
                                borderRadius: BorderRadius.circular(4),
                              ),
                              child: const Text(
                                'QC SIGN-OFF',
                                style: TextStyle(fontSize: 8, fontWeight: FontWeight.bold, color: Color(0xFFD8B4FE)),
                              ),
                            ),
                          ],
                        ],
                      ),
                      const SizedBox(height: 3),
                      Text(
                        '0${runningOp.sequenceOrder}. ${runningOp.operationName}',
                        style: const TextStyle(fontSize: 13, fontWeight: FontWeight.bold, color: Colors.white),
                      ),
                    ],
                  ),
                ),
                Text(
                  '${runningOp.completedQty} ok',
                  style: const TextStyle(fontSize: 12, fontWeight: FontWeight.bold, color: Color(0xFF10B981)),
                ),
              ],
            ),
          ),
          const SizedBox(height: 16),

          // 4. Center Stage: Ergonomic Tactile Output Controls (64px)
          const Text(
            'SHOP-FLOOR WIP COUNTERS',
            style: TextStyle(fontSize: 10, fontWeight: FontWeight.bold, letterSpacing: 0.8, color: Color(0xFF64748B)),
          ),
          const SizedBox(height: 8),

          Row(
            children: [
              Expanded(
                flex: 2,
                child: SizedBox(
                  height: 64,
                  child: ElevatedButton(
                    style: ElevatedButton.styleFrom(
                      backgroundColor: const Color(0xFF10B981),
                      foregroundColor: const Color(0xFF042F1A),
                      elevation: 2,
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                    ),
                    onPressed: () {
                      storage.advanceStep(deltaCompleted: 1, deltaScrap: 0);
                      widget.onStateChanged();
                      setState(() {});
                    },
                    child: const Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Text('+1 PASS', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w900)),
                        Text('Good Unit', style: TextStyle(fontSize: 10, fontWeight: FontWeight.bold)),
                      ],
                    ),
                  ),
                ),
              ),
              const SizedBox(width: 8),
              Expanded(
                flex: 2,
                child: SizedBox(
                  height: 64,
                  child: ElevatedButton(
                    style: ElevatedButton.styleFrom(
                      backgroundColor: const Color(0xFF059669),
                      foregroundColor: Colors.white,
                      elevation: 2,
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                    ),
                    onPressed: () {
                      storage.advanceStep(deltaCompleted: 5, deltaScrap: 0);
                      widget.onStateChanged();
                      setState(() {});
                    },
                    child: const Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Text('+5 PASS', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w900)),
                        Text('Batch Pack', style: TextStyle(fontSize: 10, fontWeight: FontWeight.bold)),
                      ],
                    ),
                  ),
                ),
              ),
              const SizedBox(width: 8),
              Expanded(
                flex: 2,
                child: SizedBox(
                  height: 64,
                  child: ElevatedButton(
                    style: ElevatedButton.styleFrom(
                      backgroundColor: const Color(0xFFF43F5E),
                      foregroundColor: Colors.white,
                      elevation: 2,
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                    ),
                    onPressed: _showScrapBottomSheet,
                    child: const Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Text('+1 SCRAP', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w900)),
                        Text('Log Defect', style: TextStyle(fontSize: 10, fontWeight: FontWeight.bold)),
                      ],
                    ),
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),

          // Complete Step & Advance / Order Completed Banner
          if (order.status == ProductionOrderStatus.completed)
            Container(
              width: double.infinity,
              padding: const EdgeInsets.symmetric(vertical: 12, horizontal: 14),
              decoration: BoxDecoration(
                color: const Color(0x1A10B981),
                borderRadius: BorderRadius.circular(10),
                border: Border.all(color: const Color(0x6610B981)),
              ),
              child: const Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Icon(Icons.verified, color: Color(0xFF10B981), size: 18),
                  SizedBox(width: 8),
                  Text(
                    'ALL ROUTING STEPS COMPLETED',
                    style: TextStyle(fontSize: 12, fontWeight: FontWeight.w800, color: Color(0xFF10B981)),
                  ),
                ],
              ),
            )
          else
            SizedBox(
              width: double.infinity,
              height: 44,
              child: OutlinedButton.icon(
                style: OutlinedButton.styleFrom(
                  backgroundColor: const Color(0xFF0F172A),
                  foregroundColor: const Color(0xFF38BDF8),
                  side: const BorderSide(color: Color(0x4D38BDF8)),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                ),
                icon: const Icon(Icons.skip_next_rounded, size: 18),
                label: Text(
                  runningOp.sequenceOrder == order.operations.length
                      ? 'COMPLETE FINAL STEP & FINISH ORDER'
                      : 'COMPLETE STEP ${runningOp.sequenceOrder} & ADVANCE TO NEXT',
                  style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w800, letterSpacing: 0.4),
                ),
                onPressed: () {
                  final isOrderDone = storage.completeActiveStep();
                  widget.onStateChanged();
                  setState(() {});
                  ScaffoldMessenger.of(context).showSnackBar(
                    SnackBar(
                      backgroundColor: const Color(0xFF0F172A),
                      content: Text(
                        isOrderDone
                            ? 'Order ${order.orderNumber} completed!'
                            : 'Step ${runningOp.sequenceOrder} completed. Next station active.',
                        style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w600),
                      ),
                      duration: const Duration(seconds: 2),
                    ),
                  );
                },
              ),
            ),
          const SizedBox(height: 16),

          // 5. Collapsible Routing Sequence Checklist
          GestureDetector(
            onTap: () => setState(() => _showOperationChecklist = !_showOperationChecklist),
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
              decoration: BoxDecoration(
                color: const Color(0xFF0F172A),
                borderRadius: BorderRadius.circular(10),
                border: Border.all(color: const Color(0xFF1E293B)),
              ),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(
                    'ROUTING STEPS (${order.operations.length})',
                    style: const TextStyle(fontSize: 11, fontWeight: FontWeight.bold, color: Color(0xFF94A3B8)),
                  ),
                  Icon(
                    _showOperationChecklist ? Icons.keyboard_arrow_up : Icons.keyboard_arrow_down,
                    color: const Color(0xFF94A3B8),
                    size: 18,
                  ),
                ],
              ),
            ),
          ),

          if (_showOperationChecklist) ...[
            const SizedBox(height: 8),
            ...order.operations.map((op) {
              final isDone = op.status == 'COMPLETED';
              final isRun = op.status == 'RUNNING';

              return Container(
                margin: const EdgeInsets.only(bottom: 6),
                padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                decoration: BoxDecoration(
                  color: isRun ? const Color(0x1A38BDF8) : const Color(0xFF0F172A),
                  borderRadius: BorderRadius.circular(8),
                  border: Border.all(
                    color: isRun ? const Color(0xFF38BDF8) : const Color(0xFF1E293B),
                  ),
                ),
                child: Row(
                  children: [
                    Icon(
                      isDone
                          ? Icons.check_circle
                          : isRun
                              ? Icons.play_circle_fill
                              : Icons.radio_button_unchecked,
                      color: isDone
                          ? const Color(0xFF10B981)
                          : isRun
                              ? const Color(0xFF38BDF8)
                              : const Color(0xFF64748B),
                      size: 16,
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      child: Text(
                        '0${op.sequenceOrder}. ${op.operationName}',
                        style: TextStyle(
                          fontSize: 12,
                          fontWeight: isRun ? FontWeight.bold : FontWeight.w500,
                          color: isDone || isRun ? Colors.white : const Color(0xFF94A3B8),
                        ),
                      ),
                    ),
                    Text(
                      '${op.completedQty} ok',
                      style: const TextStyle(fontSize: 11, fontWeight: FontWeight.bold, color: Color(0xFF10B981)),
                    ),
                  ],
                ),
              );
            }),
          ],
        ],
      ),
    );
  }
}
