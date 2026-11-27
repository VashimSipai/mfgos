import { 
  Item, 
  Warehouse, 
  WarehouseStock, 
  StockMovement, 
  Supplier, 
  Customer, 
  WorkCenter, 
  Operation, 
  Workflow, 
  UserRole,
  Organization,
  Plant,
  UserProfile,
  BillOfMaterial,
  MaterialExplosionRequirement,
  ManufacturingRouting,
  ProductionOrder,
  ProductionOrderOperation
} from '../types';

import { 
  INITIAL_ITEMS, 
  INITIAL_WAREHOUSES, 
  INITIAL_STOCK, 
  INITIAL_MOVEMENTS, 
  INITIAL_SUPPLIERS, 
  INITIAL_CUSTOMERS, 
  INITIAL_WORK_CENTERS, 
  INITIAL_OPERATIONS, 
  INITIAL_WORKFLOWS, 
  INITIAL_ORGANIZATIONS, 
  INITIAL_PLANTS,
  INITIAL_USER,
  INITIAL_BOMS,
  INITIAL_ROUTINGS,
  INITIAL_PRODUCTION_ORDERS
} from './mockData';

const STORAGE_KEYS = {
  ORGANIZATIONS: 'mfgos_organizations',
  PLANTS: 'mfgos_plants',
  ITEMS: 'mfgos_items',
  WAREHOUSES: 'mfgos_warehouses',
  STOCK: 'mfgos_warehouse_stock',
  MOVEMENTS: 'mfgos_stock_movements',
  SUPPLIERS: 'mfgos_suppliers',
  CUSTOMERS: 'mfgos_customers',
  WORK_CENTERS: 'mfgos_work_centers',
  OPERATIONS: 'mfgos_operations',
  WORKFLOWS: 'mfgos_workflows',
  ACTIVE_ROLE: 'mfgos_active_role',
  ACTIVE_ORG: 'mfgos_active_org_id',
  ACTIVE_PLANT: 'mfgos_active_plant_id',
  CURRENT_USER: 'mfgos_current_user',
  BOMS: 'mfgos_boms',
  ROUTINGS: 'mfgos_routings',
  PRODUCTION_ORDERS: 'mfgos_production_orders'
};

function getStorageItem<T>(key: string, defaultValue: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return defaultValue;
    return JSON.parse(raw);
  } catch (err) {
    console.warn(`Error reading ${key} from localStorage:`, err);
    return defaultValue;
  }
}

function setStorageItem<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error(`Error saving ${key} to localStorage:`, err);
  }
}

export class StorageService {
  // Organizations & Context
  static getOrganizations(): Organization[] {
    return getStorageItem(STORAGE_KEYS.ORGANIZATIONS, INITIAL_ORGANIZATIONS);
  }

  static getPlants(): Plant[] {
    return getStorageItem(STORAGE_KEYS.PLANTS, INITIAL_PLANTS);
  }

  static getActiveOrgId(): string {
    return getStorageItem(STORAGE_KEYS.ACTIVE_ORG, INITIAL_ORGANIZATIONS[0].id);
  }

  static setActiveOrgId(orgId: string): void {
    setStorageItem(STORAGE_KEYS.ACTIVE_ORG, orgId);
  }

  static getActivePlantId(): string {
    return getStorageItem(STORAGE_KEYS.ACTIVE_PLANT, INITIAL_PLANTS[0].id);
  }

  static setActivePlantId(plantId: string): void {
    setStorageItem(STORAGE_KEYS.ACTIVE_PLANT, plantId);
  }

  static getActiveRole(): UserRole {
    return getStorageItem(STORAGE_KEYS.ACTIVE_ROLE, 'SUPER_ADMIN');
  }

  static setActiveRole(role: UserRole): void {
    setStorageItem(STORAGE_KEYS.ACTIVE_ROLE, role);
    const currentUser = this.getCurrentUser();
    if (currentUser) {
      this.setCurrentUser({ ...currentUser, role });
    }
  }

  // Authentication & Session
  static getCurrentUser(): UserProfile {
    return getStorageItem(STORAGE_KEYS.CURRENT_USER, INITIAL_USER);
  }

  static setCurrentUser(user: UserProfile): void {
    setStorageItem(STORAGE_KEYS.CURRENT_USER, user);
    setStorageItem(STORAGE_KEYS.ACTIVE_ROLE, user.role);
  }

  static login(email: string, role: UserRole, fullName?: string): UserProfile {
    const user: UserProfile = {
      id: `usr-${Date.now()}`,
      email: email || 'operator@mfgos.io',
      full_name: fullName || (email ? email.split('@')[0] : 'Demo Operator'),
      role: role || 'SUPER_ADMIN',
      avatar_url: ''
    };
    this.setCurrentUser(user);
    return user;
  }

  static logout(): void {
    const guestUser: UserProfile = {
      id: 'guest',
      email: 'guest@mfgos.io',
      full_name: 'Guest User',
      role: 'PROD_OPERATOR',
      avatar_url: ''
    };
    this.setCurrentUser(guestUser);
  }

  // Master Data
  static getItems(): Item[] {
    return getStorageItem(STORAGE_KEYS.ITEMS, INITIAL_ITEMS);
  }

  static addItem(newItem: Omit<Item, 'id'>): Item {
    const items = this.getItems();
    const item: Item = {
      ...newItem,
      id: `item-${Date.now()}`
    };
    items.unshift(item);
    setStorageItem(STORAGE_KEYS.ITEMS, items);
    return item;
  }

  static getWarehouses(): Warehouse[] {
    return getStorageItem(STORAGE_KEYS.WAREHOUSES, INITIAL_WAREHOUSES);
  }

  static getStockBalances(): WarehouseStock[] {
    return getStorageItem(STORAGE_KEYS.STOCK, INITIAL_STOCK);
  }

  static getStockMovements(): StockMovement[] {
    return getStorageItem(STORAGE_KEYS.MOVEMENTS, INITIAL_MOVEMENTS);
  }

  static getSuppliers(): Supplier[] {
    return getStorageItem(STORAGE_KEYS.SUPPLIERS, INITIAL_SUPPLIERS);
  }

  static getCustomers(): Customer[] {
    return getStorageItem(STORAGE_KEYS.CUSTOMERS, INITIAL_CUSTOMERS);
  }

  static getWorkCenters(): WorkCenter[] {
    return getStorageItem(STORAGE_KEYS.WORK_CENTERS, INITIAL_WORK_CENTERS);
  }

  static getOperations(): Operation[] {
    return getStorageItem(STORAGE_KEYS.OPERATIONS, INITIAL_OPERATIONS);
  }

  static getWorkflows(): Workflow[] {
    return getStorageItem(STORAGE_KEYS.WORKFLOWS, INITIAL_WORKFLOWS);
  }

  // Transaction-Safe Stock Ledger Mutations

  /**
   * Receive goods into a warehouse
   */
  static recordStockReceipt(params: {
    itemId: string;
    warehouseId: string;
    quantity: number;
    referenceId: string;
    batchLot?: string;
    remarks?: string;
    userName?: string;
  }): StockMovement {
    const { itemId, warehouseId, quantity, referenceId, batchLot, remarks, userName } = params;

    if (quantity <= 0) {
      throw new Error('Received quantity must be greater than zero');
    }

    const items = this.getItems();
    const item = items.find(i => i.id === itemId);
    if (!item) throw new Error(`Item ${itemId} not found`);

    const warehouses = this.getWarehouses();
    const warehouse = warehouses.find(w => w.id === warehouseId);
    if (!warehouse) throw new Error(`Warehouse ${warehouseId} not found`);

    // 1. Update cached stock balance
    const stockList = this.getStockBalances();
    const existingIndex = stockList.findIndex(
      s => s.item_id === itemId && s.warehouse_id === warehouseId
    );

    if (existingIndex >= 0) {
      stockList[existingIndex].current_quantity += quantity;
      stockList[existingIndex].last_updated = new Date().toISOString();
    } else {
      stockList.push({
        id: `stk-${Date.now()}`,
        item_id: itemId,
        warehouse_id: warehouseId,
        current_quantity: quantity,
        allocated_quantity: 0,
        last_updated: new Date().toISOString()
      });
    }
    setStorageItem(STORAGE_KEYS.STOCK, stockList);

    // 2. Append immutable ledger movement
    const movements = this.getStockMovements();
    const newMovement: StockMovement = {
      id: `mov-${Date.now()}`,
      item_id: itemId,
      item_sku: item.sku,
      item_name: item.name,
      warehouse_id: warehouseId,
      warehouse_code: warehouse.code,
      movement_type: 'RECEIPT',
      quantity: quantity,
      reference_type: 'PURCHASE_RECEIPT',
      reference_id: referenceId || `GRN-${Date.now().toString().slice(-6)}`,
      batch_lot_number: batchLot || 'BATCH-STD',
      remarks: remarks || 'Purchase goods receipt verified',
      created_by_name: userName || 'Warehouse Team',
      created_at: new Date().toISOString()
    };

    movements.unshift(newMovement);
    setStorageItem(STORAGE_KEYS.MOVEMENTS, movements);
    return newMovement;
  }

  /**
   * Issue material to production floor with strict non-negative check
   */
  static issueMaterialToProduction(params: {
    itemId: string;
    warehouseId: string;
    quantity: number;
    workOrderNumber: string;
    remarks?: string;
    userName?: string;
  }): StockMovement {
    const { itemId, warehouseId, quantity, workOrderNumber, remarks, userName } = params;

    if (quantity <= 0) {
      throw new Error('Issue quantity must be greater than zero');
    }

    const items = this.getItems();
    const item = items.find(i => i.id === itemId);
    if (!item) throw new Error('Item not found');

    const warehouses = this.getWarehouses();
    const warehouse = warehouses.find(w => w.id === warehouseId);
    if (!warehouse) throw new Error('Warehouse not found');

    const stockList = this.getStockBalances();
    const stockIndex = stockList.findIndex(
      s => s.item_id === itemId && s.warehouse_id === warehouseId
    );

    const available = stockIndex >= 0 ? stockList[stockIndex].current_quantity : 0;

    // Strict non-negative inventory rule
    if (available < quantity) {
      throw new Error(
        `ERR_INSUFFICIENT_STOCK: Available stock is ${available} ${item.uom}, but attempted to issue ${quantity} ${item.uom}. (Deficit: ${(quantity - available).toFixed(2)})`
      );
    }

    // Deduct stock
    stockList[stockIndex].current_quantity -= quantity;
    stockList[stockIndex].last_updated = new Date().toISOString();
    setStorageItem(STORAGE_KEYS.STOCK, stockList);

    // Ledger entry (negative quantity)
    const movements = this.getStockMovements();
    const newMovement: StockMovement = {
      id: `mov-${Date.now()}`,
      item_id: itemId,
      item_sku: item.sku,
      item_name: item.name,
      warehouse_id: warehouseId,
      warehouse_code: warehouse.code,
      movement_type: 'ISSUE',
      quantity: -quantity,
      reference_type: 'PRODUCTION_ORDER',
      reference_id: workOrderNumber || 'PO-2026-WIP',
      remarks: remarks || `Issued to shop floor for job ${workOrderNumber}`,
      created_by_name: userName || 'Warehouse Manager',
      created_at: new Date().toISOString()
    };

    movements.unshift(newMovement);
    setStorageItem(STORAGE_KEYS.MOVEMENTS, movements);
    return newMovement;
  }

  /**
   * Transfer material between two warehouses atomically
   */
  static executeStockTransfer(params: {
    itemId: string;
    sourceWarehouseId: string;
    destWarehouseId: string;
    quantity: number;
    remarks?: string;
    userName?: string;
  }): { outMovement: StockMovement; inMovement: StockMovement } {
    const { itemId, sourceWarehouseId, destWarehouseId, quantity, remarks, userName } = params;

    if (quantity <= 0) throw new Error('Transfer quantity must be positive');
    if (sourceWarehouseId === destWarehouseId) {
      throw new Error('Source and destination warehouses cannot be the same');
    }

    const items = this.getItems();
    const item = items.find(i => i.id === itemId);
    if (!item) throw new Error('Item not found');

    const warehouses = this.getWarehouses();
    const sourceWh = warehouses.find(w => w.id === sourceWarehouseId);
    const destWh = warehouses.find(w => w.id === destWarehouseId);
    if (!sourceWh || !destWh) throw new Error('Warehouse not found');

    const stockList = this.getStockBalances();
    const sourceIndex = stockList.findIndex(
      s => s.item_id === itemId && s.warehouse_id === sourceWarehouseId
    );

    const available = sourceIndex >= 0 ? stockList[sourceIndex].current_quantity : 0;
    if (available < quantity) {
      throw new Error(
        `ERR_INSUFFICIENT_STOCK: Source warehouse ${sourceWh.code} has only ${available} ${item.uom} available.`
      );
    }

    // Deduct source
    stockList[sourceIndex].current_quantity -= quantity;
    stockList[sourceIndex].last_updated = new Date().toISOString();

    // Increment destination
    const destIndex = stockList.findIndex(
      s => s.item_id === itemId && s.warehouse_id === destWarehouseId
    );
    if (destIndex >= 0) {
      stockList[destIndex].current_quantity += quantity;
      stockList[destIndex].last_updated = new Date().toISOString();
    } else {
      stockList.push({
        id: `stk-${Date.now()}`,
        item_id: itemId,
        warehouse_id: destWarehouseId,
        current_quantity: quantity,
        allocated_quantity: 0,
        last_updated: new Date().toISOString()
      });
    }
    setStorageItem(STORAGE_KEYS.STOCK, stockList);

    // Ledger entries
    const movements = this.getStockMovements();
    const transferRef = `TRF-${Date.now().toString().slice(-6)}`;

    const outMovement: StockMovement = {
      id: `mov-${Date.now()}-out`,
      item_id: itemId,
      item_sku: item.sku,
      item_name: item.name,
      warehouse_id: sourceWarehouseId,
      warehouse_code: sourceWh.code,
      movement_type: 'TRANSFER',
      quantity: -quantity,
      reference_type: 'TRANSFER_OUT',
      reference_id: transferRef,
      remarks: remarks || `Transferred to ${destWh.name}`,
      created_by_name: userName || 'Warehouse Manager',
      created_at: new Date().toISOString()
    };

    const inMovement: StockMovement = {
      id: `mov-${Date.now()}-in`,
      item_id: itemId,
      item_sku: item.sku,
      item_name: item.name,
      warehouse_id: destWarehouseId,
      warehouse_code: destWh.code,
      movement_type: 'TRANSFER',
      quantity: quantity,
      reference_type: 'TRANSFER_IN',
      reference_id: transferRef,
      remarks: remarks || `Received from ${sourceWh.name}`,
      created_by_name: userName || 'Warehouse Manager',
      created_at: new Date().toISOString()
    };

    movements.unshift(inMovement);
    movements.unshift(outMovement);
    setStorageItem(STORAGE_KEYS.MOVEMENTS, movements);

    return { outMovement, inMovement };
  }

  /**
   * Execute physical cycle count stock adjustment
   */
  static executeStockAdjustment(params: {
    itemId: string;
    warehouseId: string;
    countedQuantity: number;
    reason: string;
    userName?: string;
  }): StockMovement {
    const { itemId, warehouseId, countedQuantity, reason, userName } = params;

    if (countedQuantity < 0) {
      throw new Error('Counted inventory quantity cannot be negative');
    }

    const items = this.getItems();
    const item = items.find(i => i.id === itemId);
    if (!item) throw new Error('Item not found');

    const warehouses = this.getWarehouses();
    const warehouse = warehouses.find(w => w.id === warehouseId);
    if (!warehouse) throw new Error('Warehouse not found');

    const stockList = this.getStockBalances();
    const stockIndex = stockList.findIndex(
      s => s.item_id === itemId && s.warehouse_id === warehouseId
    );

    const currentQty = stockIndex >= 0 ? stockList[stockIndex].current_quantity : 0;
    const variance = countedQuantity - currentQty;

    if (stockIndex >= 0) {
      stockList[stockIndex].current_quantity = countedQuantity;
      stockList[stockIndex].last_updated = new Date().toISOString();
    } else {
      stockList.push({
        id: `stk-${Date.now()}`,
        item_id: itemId,
        warehouse_id: warehouseId,
        current_quantity: countedQuantity,
        allocated_quantity: 0,
        last_updated: new Date().toISOString()
      });
    }
    setStorageItem(STORAGE_KEYS.STOCK, stockList);

    const movements = this.getStockMovements();
    const newMovement: StockMovement = {
      id: `mov-${Date.now()}`,
      item_id: itemId,
      item_sku: item.sku,
      item_name: item.name,
      warehouse_id: warehouseId,
      warehouse_code: warehouse.code,
      movement_type: 'ADJUSTMENT',
      quantity: variance,
      reference_type: 'PHYSICAL_AUDIT',
      reference_id: `AUDIT-${Date.now().toString().slice(-6)}`,
      remarks: reason || `Count reconciliation (Was ${currentQty}, Now ${countedQuantity})`,
      created_by_name: userName || 'Quality/Warehouse Auditor',
      created_at: new Date().toISOString()
    };

    movements.unshift(newMovement);
    setStorageItem(STORAGE_KEYS.MOVEMENTS, movements);
    return newMovement;
  }

  // ============================================================================
  // PHASE 2 METHODS: BOM, ROUTING & PRODUCTION ORDERS
  // ============================================================================

  // --- Bill of Materials (BOM) ---
  static getBOMs(): BillOfMaterial[] {
    return getStorageItem(STORAGE_KEYS.BOMS, INITIAL_BOMS);
  }

  static getBOMById(id: string): BillOfMaterial | undefined {
    return this.getBOMs().find(b => b.id === id);
  }

  static saveBOM(bom: BillOfMaterial): void {
    const boms = this.getBOMs();
    const idx = boms.findIndex(b => b.id === bom.id);
    if (idx >= 0) {
      boms[idx] = bom;
    } else {
      boms.push(bom);
    }
    setStorageItem(STORAGE_KEYS.BOMS, boms);
  }

  /**
   * Material Explosion: Computes total gross raw materials needed for a planned batch
   * taking component scrap % into account, and checks against available warehouse stock.
   */
  static explodeMaterialRequirements(bomId: string, batchQuantity: number): MaterialExplosionRequirement[] {
    const bom = this.getBOMById(bomId) || this.getBOMs()[0];
    if (!bom) return [];

    const items = this.getItems();
    const stockList = this.getStockBalances();

    return bom.components.map(comp => {
      const item = items.find(i => i.id === comp.component_item_id);
      const grossMultiplier = 1 + (comp.scrap_percentage / 100);
      const totalRequired = Math.round(comp.quantity_per_unit * batchQuantity * grossMultiplier * 100) / 100;
      
      // Calculate total stock across all active warehouses
      const itemStock = stockList.filter(s => s.item_id === comp.component_item_id);
      const totalAvailable = itemStock.reduce((acc, curr) => acc + curr.current_quantity, 0);
      const shortage = Math.max(0, totalRequired - totalAvailable);
      const standardCost = item?.standard_cost || 0;

      return {
        component_item_id: comp.component_item_id,
        component_sku: item?.sku || 'SKU-UNKNOWN',
        component_name: item?.name || 'Raw Component',
        uom: item?.uom || 'pcs',
        unit_qty: comp.quantity_per_unit,
        scrap_pct: comp.scrap_percentage,
        total_required_qty: totalRequired,
        available_qty: totalAvailable,
        shortage_qty: shortage,
        standard_cost: standardCost,
        total_estimated_cost: Math.round(totalRequired * standardCost * 100) / 100
      };
    });
  }

  // --- Manufacturing Routings ---
  static getRoutings(): ManufacturingRouting[] {
    return getStorageItem(STORAGE_KEYS.ROUTINGS, INITIAL_ROUTINGS);
  }

  static getRoutingById(id: string): ManufacturingRouting | undefined {
    return this.getRoutings().find(r => r.id === id);
  }

  static saveRouting(routing: ManufacturingRouting): void {
    const routings = this.getRoutings();
    const idx = routings.findIndex(r => r.id === routing.id);
    if (idx >= 0) {
      routings[idx] = routing;
    } else {
      routings.push(routing);
    }
    setStorageItem(STORAGE_KEYS.ROUTINGS, routings);
  }

  // --- Production Orders & Shop Floor Execution ---
  static getProductionOrders(): ProductionOrder[] {
    return getStorageItem(STORAGE_KEYS.PRODUCTION_ORDERS, INITIAL_PRODUCTION_ORDERS);
  }

  static getProductionOrderById(id: string): ProductionOrder | undefined {
    return this.getProductionOrders().find(po => po.id === id);
  }

  static createProductionOrder(orderData: Partial<ProductionOrder>): ProductionOrder {
    const orders = this.getProductionOrders();
    const items = this.getItems();
    const routings = this.getRoutings();
    const operations = this.getOperations();
    const workCenters = this.getWorkCenters();

    const selectedProduct = items.find(i => i.id === orderData.product_item_id) || items[0];
    const selectedRouting = routings.find(r => r.product_item_id === selectedProduct.id) || routings[0];
    const orderNumber = `PO-2026-${(orders.length + 1).toString().padStart(3, '0')}`;

    // Build initial operations from routing steps
    const orderOps: ProductionOrderOperation[] = (selectedRouting?.steps || []).map((step, idx) => {
      const op = operations.find(o => o.id === step.operation_id);
      const wc = workCenters.find(w => w.id === step.work_center_id);
      return {
        id: `po-op-${Date.now()}-${idx}`,
        production_order_id: '',
        sequence_order: step.sequence_order,
        operation_id: step.operation_id,
        operation_name: op?.name || 'Standard Production Step',
        work_center_id: step.work_center_id,
        work_center_name: wc?.name || 'Assigned Work Center',
        status: idx === 0 ? 'RUNNING' : 'PENDING',
        completed_qty: 0,
        scrap_qty: 0
      };
    });

    const newOrder: ProductionOrder = {
      id: `po-${Date.now()}`,
      order_number: orderNumber,
      product_item_id: selectedProduct.id,
      bom_id: orderData.bom_id || (this.getBOMs()[0]?.id || 'bom-gear-01'),
      routing_id: selectedRouting?.id || 'rt-gear-01',
      target_quantity: orderData.target_quantity || 100,
      completed_quantity: 0,
      scrap_quantity: 0,
      status: 'RELEASED',
      batch_lot_number: orderData.batch_lot_number || `BATCH-${Date.now().toString().slice(-4)}`,
      priority: orderData.priority || 'NORMAL',
      start_date: orderData.start_date || new Date().toISOString().split('T')[0],
      due_date: orderData.due_date || new Date(Date.now() + 86400000 * 5).toISOString().split('T')[0],
      created_at: new Date().toISOString(),
      operations: orderOps
    };

    newOrder.operations.forEach(op => { op.production_order_id = newOrder.id; });

    orders.unshift(newOrder);
    setStorageItem(STORAGE_KEYS.PRODUCTION_ORDERS, orders);
    return newOrder;
  }

  static releaseProductionOrder(orderId: string): ProductionOrder {
    const orders = this.getProductionOrders();
    const order = orders.find(o => o.id === orderId);
    if (!order) throw new Error('Order not found');

    order.status = 'RELEASED';
    if (order.operations.length > 0 && order.operations[0].status === 'PENDING') {
      order.operations[0].status = 'RUNNING';
      order.operations[0].started_at = new Date().toISOString();
    }

    setStorageItem(STORAGE_KEYS.PRODUCTION_ORDERS, orders);
    return order;
  }

  static advanceOrderOperation(
    orderId: string, 
    operationId: string, 
    completedDelta: number, 
    scrapDelta: number, 
    defectReason?: string,
    operatorName?: string
  ): ProductionOrder {
    const orders = this.getProductionOrders();
    const order = orders.find(o => o.id === orderId);
    if (!order) throw new Error('Production order not found');

    const opIdx = order.operations.findIndex(o => o.id === operationId);
    if (opIdx < 0) throw new Error('Operation not found in order');

    const currentOp = order.operations[opIdx];
    currentOp.completed_qty += completedDelta;
    currentOp.scrap_qty += scrapDelta;
    if (defectReason) currentOp.defect_reason = defectReason;
    if (operatorName) currentOp.operator_name = operatorName;

    // Check if current operation is finished
    const effectiveTotal = currentOp.completed_qty + currentOp.scrap_qty;
    if (effectiveTotal >= order.target_quantity) {
      currentOp.status = 'COMPLETED';
      currentOp.completed_at = new Date().toISOString();

      // Advance to next operation if exists
      if (opIdx + 1 < order.operations.length) {
        order.operations[opIdx + 1].status = 'RUNNING';
        order.operations[opIdx + 1].started_at = new Date().toISOString();
        order.status = 'IN_PROGRESS';
      } else {
        // All operations complete!
        order.status = 'COMPLETED';
        order.completed_quantity = currentOp.completed_qty;
        order.scrap_quantity = currentOp.scrap_qty;

        // Auto-receive finished goods into Finished Goods warehouse
        const fgWh = this.getWarehouses().find(w => !w.is_production_floor && w.code.includes('FG')) || this.getWarehouses()[0];
        try {
          this.recordStockReceipt({
            itemId: order.product_item_id,
            warehouseId: fgWh.id,
            quantity: currentOp.completed_qty,
            referenceId: order.order_number,
            batchLot: order.batch_lot_number,
            remarks: `Automated receipt upon completion of ${order.order_number}`
          });
        } catch (e) {
          console.warn('Could not auto-receive finished goods:', e);
        }
      }
    } else {
      order.status = 'IN_PROGRESS';
      currentOp.status = 'RUNNING';
    }

    setStorageItem(STORAGE_KEYS.PRODUCTION_ORDERS, orders);
    return order;
  }

  static completeProductionOrder(orderId: string): ProductionOrder {
    const orders = this.getProductionOrders();
    const order = orders.find(o => o.id === orderId);
    if (!order) throw new Error('Order not found');

    order.status = 'COMPLETED';
    order.operations.forEach(op => {
      if (op.status !== 'COMPLETED') {
        op.status = 'COMPLETED';
        op.completed_qty = order.target_quantity;
      }
    });
    order.completed_quantity = order.target_quantity - order.scrap_quantity;

    setStorageItem(STORAGE_KEYS.PRODUCTION_ORDERS, orders);
    return order;
  }

  /**
   * Reset store to clean demonstration state
   */
  static resetToDefault(): void {
    localStorage.clear();
    setStorageItem(STORAGE_KEYS.ORGANIZATIONS, INITIAL_ORGANIZATIONS);
    setStorageItem(STORAGE_KEYS.PLANTS, INITIAL_PLANTS);
    setStorageItem(STORAGE_KEYS.ITEMS, INITIAL_ITEMS);
    setStorageItem(STORAGE_KEYS.WAREHOUSES, INITIAL_WAREHOUSES);
    setStorageItem(STORAGE_KEYS.STOCK, INITIAL_STOCK);
    setStorageItem(STORAGE_KEYS.MOVEMENTS, INITIAL_MOVEMENTS);
    setStorageItem(STORAGE_KEYS.SUPPLIERS, INITIAL_SUPPLIERS);
    setStorageItem(STORAGE_KEYS.CUSTOMERS, INITIAL_CUSTOMERS);
    setStorageItem(STORAGE_KEYS.WORK_CENTERS, INITIAL_WORK_CENTERS);
    setStorageItem(STORAGE_KEYS.OPERATIONS, INITIAL_OPERATIONS);
    setStorageItem(STORAGE_KEYS.WORKFLOWS, INITIAL_WORKFLOWS);
    setStorageItem(STORAGE_KEYS.ACTIVE_ROLE, 'SUPER_ADMIN');
    setStorageItem(STORAGE_KEYS.ACTIVE_ORG, INITIAL_ORGANIZATIONS[0].id);
    setStorageItem(STORAGE_KEYS.ACTIVE_PLANT, INITIAL_PLANTS[0].id);
    setStorageItem(STORAGE_KEYS.CURRENT_USER, INITIAL_USER);
    setStorageItem(STORAGE_KEYS.BOMS, INITIAL_BOMS);
    setStorageItem(STORAGE_KEYS.ROUTINGS, INITIAL_ROUTINGS);
    setStorageItem(STORAGE_KEYS.PRODUCTION_ORDERS, INITIAL_PRODUCTION_ORDERS);
  }
}
