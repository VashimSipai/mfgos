import '../models/manufacturing_models.dart';

class MobileStorageService {
  static final MobileStorageService _instance = MobileStorageService._internal();
  factory MobileStorageService() => _instance;
  MobileStorageService._internal() {
    _initData();
  }

  bool isOnline = true;
  OperatorUser currentUser = OperatorUser(
    id: 'usr-mateo-01',
    fullName: 'Mateo Rossi',
    role: 'CNC Machine Operator',
    plantCode: 'PLT-01',
  );

  List<ProductionOrder> orders = [];
  List<Item> items = [];
  List<WarehouseStock> stocks = [];
  List<BOMComponent> gearBOM = [];
  List<OfflineSyncItem> offlineQueue = [];

  String? activeOrderId;

  ProductionOrder? get activeOrder {
    if (orders.isEmpty) return null;
    if (activeOrderId != null) {
      final found = orders.where((o) => o.id == activeOrderId).toList();
      if (found.isNotEmpty) return found.first;
    }
    final inProg = orders.where((o) => o.status == ProductionOrderStatus.inProgress).toList();
    if (inProg.isNotEmpty) return inProg.first;
    return orders.first;
  }

  bool selectOrderByNumber(String orderNumber) {
    final clean = orderNumber.trim().toUpperCase();
    final found = orders.where((o) => o.orderNumber.toUpperCase() == clean).toList();
    if (found.isNotEmpty) {
      activeOrderId = found.first.id;
      return true;
    }
    return false;
  }

  void _initData() {
    items = [
      Item(
        id: 'item-gear-01',
        sku: 'FG-GEAR-01',
        name: 'Industrial Helical Gear (Module 4, 32T)',
        description: 'Hardened chrome-moly gear for industrial reducers',
        itemType: 'FINISHED_GOOD',
        uom: 'pcs',
        safetyStock: 30,
        standardCost: 48.50,
      ),
      Item(
        id: 'item-steel-02',
        sku: 'RM-STEEL-4140',
        name: 'AISI 4140 Alloy Steel Round Bar (120mm)',
        description: 'Hot-rolled chrome-molybdenum bar stock for precision turning',
        itemType: 'RAW_MATERIAL',
        uom: 'kg',
        safetyStock: 200,
        standardCost: 4.25,
      ),
      Item(
        id: 'item-brg-03',
        sku: 'RM-BRG-6205',
        name: 'Deep Groove Ball Bearing 6205-2RS',
        description: 'Rubber-sealed precision deep groove radial bearing',
        itemType: 'RAW_MATERIAL',
        uom: 'pcs',
        safetyStock: 80,
        standardCost: 6.80,
      ),
      Item(
        id: 'item-bolt-04',
        sku: 'RM-BOLT-M8',
        name: 'M8 x 35mm Grade 10.9 Hex Bolt',
        description: 'Zinc-dichromate plated high-tensile bolts',
        itemType: 'RAW_MATERIAL',
        uom: 'pcs',
        safetyStock: 300,
        standardCost: 0.42,
      ),
    ];

    stocks = [
      WarehouseStock(
        id: 'stk-1',
        itemId: 'item-steel-02',
        warehouseName: 'Central Raw Materials Yard',
        currentQuantity: 550,
        allocatedQuantity: 120,
      ),
      WarehouseStock(
        id: 'stk-2',
        itemId: 'item-brg-03',
        warehouseName: 'Central Raw Materials Yard',
        currentQuantity: 240,
        allocatedQuantity: 80,
      ),
      WarehouseStock(
        id: 'stk-3',
        itemId: 'item-bolt-04',
        warehouseName: 'Central Raw Materials Yard',
        currentQuantity: 1200,
        allocatedQuantity: 320,
      ),
      WarehouseStock(
        id: 'stk-4',
        itemId: 'item-gear-01',
        warehouseName: 'Finished Goods Store',
        currentQuantity: 45,
        allocatedQuantity: 15,
      ),
    ];

    gearBOM = [
      BOMComponent(
        id: 'bom-c-1',
        componentItemId: 'item-steel-02',
        componentName: 'AISI 4140 Alloy Steel Bar',
        sku: 'RM-STEEL-4140',
        quantityPerUnit: 2.5,
        scrapPercentage: 4.0,
        uom: 'kg',
      ),
      BOMComponent(
        id: 'bom-c-2',
        componentItemId: 'item-brg-03',
        componentName: 'Deep Groove Bearing 6205',
        sku: 'RM-BRG-6205',
        quantityPerUnit: 1.0,
        scrapPercentage: 1.0,
        uom: 'pcs',
      ),
      BOMComponent(
        id: 'bom-c-3',
        componentItemId: 'item-bolt-04',
        componentName: 'M8 Flanged Hex Bolt',
        sku: 'RM-BOLT-M8',
        quantityPerUnit: 4.0,
        scrapPercentage: 2.0,
        uom: 'pcs',
      ),
    ];

    orders = [
      ProductionOrder(
        id: 'po-2026-001',
        orderNumber: 'PO-2026-001',
        productSku: 'FG-GEAR-01',
        productName: 'Industrial Helical Gear (Module 4, 32T)',
        targetQuantity: 100,
        completedQuantity: 96,
        scrapQuantity: 4,
        status: ProductionOrderStatus.inProgress,
        priority: OrderPriority.high,
        batchLotNumber: 'HEAT-2026-G1',
        dueDate: '2026-11-28',
        operations: [
          ProductionOrderOperation(
            id: 'po-op-1',
            sequenceOrder: 1,
            operationName: 'Precision Bar Facing & Turning',
            workCenterName: 'Haas ST-30Y CNC Turning',
            status: 'COMPLETED',
            completedQty: 98,
            scrapQty: 2,
            defectReason: 'TOOL_WEAR',
            operatorName: 'Mateo Rossi',
          ),
          ProductionOrderOperation(
            id: 'po-op-2',
            sequenceOrder: 2,
            operationName: 'Gear Teeth Involute Hobbing',
            workCenterName: 'Liebherr LC-280 Hobbing',
            status: 'RUNNING',
            completedQty: 54,
            scrapQty: 1,
            defectReason: 'DIMENSION_OUT_OF_SPEC',
            operatorName: 'Mateo Rossi',
          ),
          ProductionOrderOperation(
            id: 'po-op-3',
            sequenceOrder: 3,
            operationName: 'Zeiss CMM Quality Inspection Gate',
            workCenterName: 'Zeiss Contura CMM Station',
            requiresQc: true,
            status: 'PENDING',
          ),
        ],
      ),
      ProductionOrder(
        id: 'po-2026-002',
        orderNumber: 'PO-2026-002',
        productSku: 'FG-GEAR-01',
        productName: 'Industrial Helical Gear (Module 4, 32T)',
        targetQuantity: 50,
        completedQuantity: 0,
        scrapQuantity: 0,
        status: ProductionOrderStatus.released,
        priority: OrderPriority.normal,
        batchLotNumber: 'HEAT-2026-G2',
        dueDate: '2026-12-02',
        operations: [
          ProductionOrderOperation(
            id: 'po-op-21',
            sequenceOrder: 1,
            operationName: 'Precision Bar Facing & Turning',
            workCenterName: 'Haas ST-30Y CNC Turning',
            status: 'PENDING',
          ),
          ProductionOrderOperation(
            id: 'po-op-22',
            sequenceOrder: 2,
            operationName: 'Gear Teeth Involute Hobbing',
            workCenterName: 'Liebherr LC-280 Hobbing',
            status: 'PENDING',
          ),
        ],
      ),
      ProductionOrder(
        id: 'po-2026-003',
        orderNumber: 'PO-2026-003',
        productSku: 'FG-GEAR-01',
        productName: 'Industrial Helical Gear (Module 4, 32T)',
        targetQuantity: 25,
        completedQuantity: 25,
        scrapQuantity: 1,
        status: ProductionOrderStatus.completed,
        priority: OrderPriority.urgent,
        batchLotNumber: 'HEAT-2026-G0',
        dueDate: '2026-11-20',
        operations: [
          ProductionOrderOperation(
            id: 'po-op-31',
            sequenceOrder: 1,
            operationName: 'Precision Bar Facing & Turning',
            workCenterName: 'Haas ST-30Y CNC Turning',
            status: 'COMPLETED',
            completedQty: 26,
            scrapQty: 0,
            operatorName: 'Mateo Rossi',
          ),
          ProductionOrderOperation(
            id: 'po-op-32',
            sequenceOrder: 2,
            operationName: 'Gear Teeth Involute Hobbing',
            workCenterName: 'Liebherr LC-280 Hobbing',
            status: 'COMPLETED',
            completedQty: 25,
            scrapQty: 1,
            defectReason: 'SURFACE_DEFECT',
            operatorName: 'Mateo Rossi',
          ),
        ],
      ),
    ];

    activeOrderId = orders.first.id;
  }

  void advanceStep({
    required int deltaCompleted,
    required int deltaScrap,
    String? defectReason,
  }) {
    final order = activeOrder;
    if (order == null) return;

    final runningOps = order.operations.where((o) => o.status == 'RUNNING').toList();
    final targetOp = runningOps.isNotEmpty
        ? runningOps.first
        : order.operations.firstWhere((o) => o.status == 'PENDING', orElse: () => order.operations.last);

    targetOp.completedQty += deltaCompleted;
    targetOp.scrapQty += deltaScrap;
    if (defectReason != null) targetOp.defectReason = defectReason;
    targetOp.operatorName = currentUser.fullName;

    order.completedQuantity = order.operations.map((o) => o.completedQty).reduce((a, b) => a < b ? a : b);
    order.scrapQuantity += deltaScrap;

    if (!isOnline) {
      offlineQueue.add(
        OfflineSyncItem(
          id: 'sync-${DateTime.now().millisecondsSinceEpoch}',
          orderNumber: order.orderNumber,
          operationName: targetOp.operationName,
          deltaCompleted: deltaCompleted,
          deltaScrap: deltaScrap,
          defectReason: defectReason,
          timestamp: DateTime.now(),
        ),
      );
    }
  }

  /// Marks the active running step COMPLETED and promotes the next PENDING step.
  /// Returns true if the entire Production Order is now complete.
  bool completeActiveStep() {
    final order = activeOrder;
    if (order == null) return false;

    final idx = order.operations.indexWhere((o) => o.status == 'RUNNING');
    final targetIdx = idx >= 0
        ? idx
        : order.operations.indexWhere((o) => o.status == 'PENDING');

    if (targetIdx < 0) return true;

    order.operations[targetIdx].status = 'COMPLETED';
    order.operations[targetIdx].operatorName = currentUser.fullName;

    if (targetIdx + 1 < order.operations.length) {
      order.operations[targetIdx + 1].status = 'RUNNING';
      order.status = ProductionOrderStatus.inProgress;
      return false;
    } else {
      order.status = ProductionOrderStatus.completed;
      return true;
    }
  }

  double getAvailableStock(String itemId) {
    final matches = stocks.where((s) => s.itemId == itemId);
    return matches.fold(0.0, (sum, s) => sum + s.currentQuantity);
  }

  void adjustStock(String stockId, double delta, String reason) {
    final idx = stocks.indexWhere((s) => s.id == stockId);
    if (idx < 0) return;

    final nextQty = stocks[idx].currentQuantity + delta;
    stocks[idx].currentQuantity = nextQty < 0 ? 0 : nextQty;

    if (!isOnline) {
      final item = items.firstWhere(
        (i) => i.id == stocks[idx].itemId,
        orElse: () => items.first,
      );
      offlineQueue.add(
        OfflineSyncItem(
          id: 'sync-stk-${DateTime.now().millisecondsSinceEpoch}',
          orderNumber: 'STOCK-${item.sku}',
          operationName: reason,
          deltaCompleted: delta.round(),
          deltaScrap: 0,
          timestamp: DateTime.now(),
        ),
      );
    }
  }

  int toggleOnline() {
    isOnline = !isOnline;
    int syncedCount = 0;
    if (isOnline && offlineQueue.isNotEmpty) {
      syncedCount = offlineQueue.length;
      offlineQueue.clear();
    }
    return syncedCount;
  }
}
