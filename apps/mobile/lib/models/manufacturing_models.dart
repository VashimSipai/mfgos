// ============================================================================
// MFGOS Factory Terminal: Domain Models
// ============================================================================

enum ProductionOrderStatus {
  draft,
  planned,
  released,
  inProgress,
  completed,
  cancelled,
}

enum OrderPriority {
  normal,
  high,
  urgent,
}

enum DefectCategory {
  dimensionOutOfSpec,
  toolWear,
  surfaceDefect,
  materialPorosity,
  operatorError,
  setupPart,
}

class Item {
  final String id;
  final String sku;
  final String name;
  final String description;
  final String itemType;
  final String uom;
  final double safetyStock;
  final double standardCost;

  Item({
    required this.id,
    required this.sku,
    required this.name,
    required this.description,
    required this.itemType,
    required this.uom,
    required this.safetyStock,
    required this.standardCost,
  });
}

class WarehouseStock {
  final String id;
  final String itemId;
  final String warehouseName;
  double currentQuantity;
  final double allocatedQuantity;

  WarehouseStock({
    required this.id,
    required this.itemId,
    required this.warehouseName,
    required this.currentQuantity,
    required this.allocatedQuantity,
  });
}

class BOMComponent {
  final String id;
  final String componentItemId;
  final String componentName;
  final String sku;
  final double quantityPerUnit;
  final double scrapPercentage;
  final String uom;

  BOMComponent({
    required this.id,
    required this.componentItemId,
    required this.componentName,
    required this.sku,
    required this.quantityPerUnit,
    required this.scrapPercentage,
    required this.uom,
  });
}

class ProductionOrderOperation {
  final String id;
  final int sequenceOrder;
  final String operationName;
  final String workCenterName;
  final bool requiresQc;
  String status; // 'PENDING', 'RUNNING', 'COMPLETED'
  int completedQty;
  int scrapQty;
  String? defectReason;
  String? operatorName;

  ProductionOrderOperation({
    required this.id,
    required this.sequenceOrder,
    required this.operationName,
    required this.workCenterName,
    this.requiresQc = false,
    this.status = 'PENDING',
    this.completedQty = 0,
    this.scrapQty = 0,
    this.defectReason,
    this.operatorName,
  });
}

class ProductionOrder {
  final String id;
  final String orderNumber;
  final String productSku;
  final String productName;
  final int targetQuantity;
  int completedQuantity;
  int scrapQuantity;
  ProductionOrderStatus status;
  final OrderPriority priority;
  final String batchLotNumber;
  final String dueDate;
  final List<ProductionOrderOperation> operations;

  ProductionOrder({
    required this.id,
    required this.orderNumber,
    required this.productSku,
    required this.productName,
    required this.targetQuantity,
    this.completedQuantity = 0,
    this.scrapQuantity = 0,
    this.status = ProductionOrderStatus.released,
    this.priority = OrderPriority.normal,
    required this.batchLotNumber,
    required this.dueDate,
    required this.operations,
  });
}

class OperatorUser {
  final String id;
  final String fullName;
  final String role;
  final String plantCode;

  OperatorUser({
    required this.id,
    required this.fullName,
    required this.role,
    required this.plantCode,
  });
}

class OfflineSyncItem {
  final String id;
  final String orderNumber;
  final String operationName;
  final int deltaCompleted;
  final int deltaScrap;
  final String? defectReason;
  final DateTime timestamp;

  OfflineSyncItem({
    required this.id,
    required this.orderNumber,
    required this.operationName,
    required this.deltaCompleted,
    required this.deltaScrap,
    this.defectReason,
    required this.timestamp,
  });
}
