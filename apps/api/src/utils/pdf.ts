import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { uploadToCloudinary } from '../config/cloudinary';

/**
 * Generate a PDF invoice for a booking and upload it to Cloudinary
 */
export async function generateInvoicePdf(booking: any): Promise<string> {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50 });
      const tempFilePath = path.join(os.tmpdir(), `invoice-${booking.bookingRef}.pdf`);
      const writeStream = fs.createWriteStream(tempFilePath);

      doc.pipe(writeStream);

      // ─── Document Header ─────────────────────────────────────────────
      doc
        .fillColor('#1a1a2e')
        .fontSize(20)
        .text('WP TOURS & TRAVELS', 50, 50, { align: 'left' })
        .fontSize(10)
        .fillColor('#777777')
        .text('Walahanduwa, Galle, Sri Lanka 80000', 50, 75)
        .text('Phone: +94 711 275 414 | Email: wasanthawasantha364@gmail.com', 50, 90)
        .text('24/7 Premium Travel Agency', 50, 105);

      // ─── Invoice Title & Metadata ────────────────────────────────────
      doc
        .fillColor('#D4AF37')
        .fontSize(22)
        .text('INVOICE / RECEIPT', 350, 50, { align: 'right' })
        .fontSize(10)
        .fillColor('#1a1a2e')
        .text(`Invoice Ref: INV-${booking.bookingRef}`, 350, 75, { align: 'right' })
        .text(`Date: ${new Date().toLocaleDateString()}`, 350, 90, { align: 'right' })
        .text(`Payment Status: ${booking.paymentStatus}`, 350, 105, { align: 'right' });

      doc.moveDown(2);
      doc.strokeColor('#e5e7eb').lineWidth(1).moveTo(50, 130).lineTo(550, 130).stroke();

      // ─── Customer Details ────────────────────────────────────────────
      doc
        .fillColor('#1a1a2e')
        .fontSize(12)
        .text('Billed To:', 50, 150, { underline: true })
        .fontSize(10)
        .text(`Name: ${booking.user?.name || 'Customer'}`, 50, 170)
        .text(`Email: ${booking.user?.email || 'N/A'}`, 50, 185)
        .text(`Phone: ${booking.user?.phone || 'N/A'}`, 50, 200);

      // ─── Booking Details ─────────────────────────────────────────────
      doc
        .fontSize(12)
        .text('Booking Details:', 300, 150, { underline: true })
        .fontSize(10)
        .text(`Booking Reference: ${booking.bookingRef}`, 300, 170)
        .text(`Booking Type: ${booking.type}`, 300, 185)
        .text(`Number of Guests: ${booking.guests}`, 300, 200)
        .text(`Start Date: ${new Date(booking.startDate).toLocaleDateString()}`, 300, 215)
        .text(`End Date: ${new Date(booking.endDate).toLocaleDateString()}`, 300, 230);

      doc.moveDown(3);
      doc.strokeColor('#e5e7eb').lineWidth(1).moveTo(50, 255).lineTo(550, 255).stroke();

      // ─── Items Table ─────────────────────────────────────────────────
      let itemTitle = 'Travel Booking';
      let itemDescription = 'Standard tourist services in Sri Lanka';

      if (booking.package) {
        itemTitle = `Tour Package: ${booking.package.name}`;
        itemDescription = `${booking.package.duration}-day premium guided itinerary.`;
      } else if (booking.hotel) {
        itemTitle = `Hotel Stay: ${booking.hotel.name}`;
        itemDescription = `Accommodation in ${booking.hotel.city}. Check-in: ${booking.hotel.checkInTime}, Check-out: ${booking.hotel.checkOutTime}`;
      } else if (booking.transport) {
        itemTitle = `Transport Hire: ${booking.transport.name}`;
        itemDescription = `Vehicle Type: ${booking.transport.type}, Capacity: ${booking.transport.capacity} passengers.`;
      }

      const tableTop = 280;
      doc
        .fillColor('#1a1a2e')
        .fontSize(10)
        .text('Item Description', 50, tableTop, { bold: true })
        .text('Quantity', 350, tableTop, { align: 'right' })
        .text('Rate', 420, tableTop, { align: 'right' })
        .text('Amount', 480, tableTop, { align: 'right' });

      doc.strokeColor('#1a1a2e').lineWidth(1.5).moveTo(50, tableTop + 15).lineTo(550, tableTop + 15).stroke();

      const itemRowTop = tableTop + 25;
      doc
        .fontSize(10)
        .text(itemTitle, 50, itemRowTop)
        .fontSize(9)
        .fillColor('#666666')
        .text(itemDescription, 50, itemRowTop + 15)
        .fontSize(10)
        .fillColor('#1a1a2e')
        .text(booking.guests.toString(), 350, itemRowTop, { align: 'right' })
        .text(`$${booking.totalPrice.toFixed(2)}`, 420, itemRowTop, { align: 'right' })
        .text(`$${booking.totalPrice.toFixed(2)}`, 480, itemRowTop, { align: 'right' });

      doc.strokeColor('#e5e7eb').lineWidth(0.5).moveTo(50, itemRowTop + 35).lineTo(550, itemRowTop + 35).stroke();

      // ─── Total Breakdown ─────────────────────────────────────────────
      const breakdownTop = itemRowTop + 50;
      doc
        .fontSize(10)
        .text('Subtotal:', 350, breakdownTop, { align: 'right' })
        .text(`$${booking.totalPrice.toFixed(2)}`, 480, breakdownTop, { align: 'right' })
        
        .text('Discount Code:', 350, breakdownTop + 15, { align: 'right' })
        .text(booking.coupon?.code ? `${booking.coupon.code}` : 'None', 480, breakdownTop + 15, { align: 'right' })
        
        .text('Discount Amount:', 350, breakdownTop + 30, { align: 'right' })
        .text(`-$${booking.discountAmount.toFixed(2)}`, 480, breakdownTop + 30, { align: 'right' });

      doc.strokeColor('#1a1a2e').lineWidth(1).moveTo(350, breakdownTop + 45).lineTo(550, breakdownTop + 45).stroke();

      doc
        .fontSize(11)
        .fillColor('#D4AF37')
        .text('Total Amount Due (USD):', 300, breakdownTop + 55, { align: 'right', bold: true })
        .fillColor('#1a1a2e')
        .text(`$${booking.finalPrice.toFixed(2)}`, 480, breakdownTop + 55, { align: 'right', bold: true });

      // ─── Footer Details ──────────────────────────────────────────────
      const footerTop = 650;
      doc.strokeColor('#e5e7eb').lineWidth(1).moveTo(50, footerTop).lineTo(550, footerTop).stroke();

      doc
        .fontSize(10)
        .fillColor('#1a1a2e')
        .text('Terms & Conditions', 50, footerTop + 15, { underline: true })
        .fontSize(8)
        .fillColor('#777777')
        .text('1. Payments are non-refundable unless specified otherwise in the tour package description.', 50, footerTop + 30)
        .text('2. Please present this copy on your arrival or at checking. 24/7 WhatsApp Support: +94 711 275 414', 50, footerTop + 42)
        .fontSize(10)
        .fillColor('#1a1a2e')
        .text('Thank you for traveling with WP Tours & Travels!', 50, footerTop + 65, { align: 'center', italic: true });

      doc.end();

      // Handle stream complete
      writeStream.on('finish', async () => {
        try {
          // Read the generated file
          const fileBuffer = await fs.promises.readFile(tempFilePath);
          
          // Upload to Cloudinary invoices folder
          const uploadResult = await uploadToCloudinary(fileBuffer, 'invoices', {
            resource_type: 'raw', // PDF is raw resource type
            format: 'pdf',
            public_id: `invoice-${booking.bookingRef}`,
          });

          // Delete temp file
          await fs.promises.unlink(tempFilePath);

          resolve(uploadResult.secure_url);
        } catch (uploadError) {
          reject(uploadError);
        }
      });

      writeStream.on('error', (err) => {
        reject(err);
      });
    } catch (err) {
      reject(err);
    }
  });
}
