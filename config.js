module.exports = {
    setup: {
        title: "pembelian kelas role",
        description: "pencet di bawha untuk melakuakn pembayaran \nHarga/kelasA;Rp1k\nkelasB;Rp1k\nkelasC;rp1k",
        color: 0x000000
    },
    classes: [
        { id: "classa", label: "KELAS_A", roleId: "1454534559348555937", price: 1000 },
        { id: "classb", label: "KELAS_B", roleId: "1454535004364472360", price: 1000 },
        { id: "classc", label: "KELAS_C", roleId: "1454535024203268096", price: 1000 }
    ],
    messages: {
        payment_dm_title: "pembelian role",
        payment_dm_body: "pencet di bawha untuk melakuakn pembayaran \nHarga/kelasA;Rp1k\nkelasB;Rp1k\nkelasC;rp1k",
        success_title: "pembayaran succes",
        success_body: "role sudah di tmabhkan",
        log_title: "HEADER_LOG_SISTEM",
        log_body: "berhasil",
        pending_limit: "ada pembyaran yang belum di bayar silahkan cencel dulu cek di dm bot",
        check_dm: "chek dm untuk pembayaran",
        contact_admin: "jika ada eror silahkan hub admin",
        cancel_success: "orderan succes di cencel"
    }
};