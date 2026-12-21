const mongoose = require("mongoose");

const OrderSchema = new mongoose.Schema({
    userId: String,
    cartId: String,
    cartItems: [{
        productId: String,
        title: String,
        image: String,
        price: String,
        quantity: Number,
        size: String,
    }, ],
    addressInfo: {
        name: String,
        addressId: String,
        address: String,
        city: String,
        pincode: String,
        phone: String,
        notes: String,
    },
    couponCode: { type: String, default: null },
    discountPercentage: { type: Number, default: 0 },
    discountAmount: { type: Number, default: 0 },
    orderStatus: String, // e.g. 'confirmed', 'pending'
    paymentMethod: String, // e.g. 'cash_on_delivery'
    paymentStatus: String, // e.g. 'paid', 'unpaid'
    totalAmount: Number,
    orderDate: Date,
    orderUpdateDate: Date,
    // Set only for orders placed by a partner site through the partner API (for example "sperolife").
    channel: String,
    // The partner's own order number, so a repeated request never creates a second order.
    externalId: String,
    // True while the items of a rejected order are back in stock. Older rejected orders never had this.
    stockReturned: Boolean,
}, { timestamps: true });

OrderSchema.index({ channel: 1, externalId: 1 }, { unique: true, partialFilterExpression: { externalId: { $type: "string" } } });

module.exports = mongoose.model("Order", OrderSchema);