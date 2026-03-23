import { useEffect, useState } from "react"
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native"
import { supabase } from "../services/supabase"
import AppDialog from "../components/AppDialog"

export default function PaymentSettingsScreen() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [qrisEnabled, setQrisEnabled] = useState(false)
  const [qrisString, setQrisString] = useState("")

  const [danaEnabled, setDanaEnabled] = useState(false)
  const [danaNumber, setDanaNumber] = useState("")

  const [gopayEnabled, setGopayEnabled] = useState(false)
  const [gopayNumber, setGopayNumber] = useState("")

  const [ovoEnabled, setOvoEnabled] = useState(false)
  const [ovoNumber, setOvoNumber] = useState("")

  const [shopeepayEnabled, setShopeePayEnabled] = useState(false)
  const [shopeepayNumber, setShopeePayNumber] = useState("")

  const [bankEnabled, setBankEnabled] = useState(false)
  const [bankName, setBankName] = useState("")
  const [bankAccountName, setBankAccountName] = useState("")
  const [bankAccountNumber, setBankAccountNumber] = useState("")

  const [dialogVisible, setDialogVisible] = useState(false)
  const [dialogTitle, setDialogTitle] = useState("")
  const [dialogMessage, setDialogMessage] = useState("")

  function showDialog(title: string, message: string) {
    setDialogTitle(title)
    setDialogMessage(message)
    setDialogVisible(true)
  }

  useEffect(() => {
    ;(async () => {
      setLoading(true)

      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        setLoading(false)
        return
      }

      const { data, error } = await supabase
        .from("profile_payment_settings")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle()

      if (!error && data) {
        setQrisEnabled(data.qris_enabled || false)
        setQrisString(data.qris_string || "")

        setDanaEnabled(data.dana_enabled || false)
        setDanaNumber(data.dana_number || "")

        setGopayEnabled(data.gopay_enabled || false)
        setGopayNumber(data.gopay_number || "")

        setOvoEnabled(data.ovo_enabled || false)
        setOvoNumber(data.ovo_number || "")

        setShopeePayEnabled(data.shopeepay_enabled || false)
        setShopeePayNumber(data.shopeepay_number || "")

        setBankEnabled(data.bank_enabled || false)
        setBankName(data.bank_name || "")
        setBankAccountName(data.bank_account_name || "")
        setBankAccountNumber(data.bank_account_number || "")
      }

      setLoading(false)
    })()
  }, [])

  const saveSettings = async () => {
    try {
      setSaving(true)

      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        showDialog("Error", "Kamu harus login dulu")
        return
      }

      const { error } = await supabase
        .from("profile_payment_settings")
        .upsert({
          user_id: user.id,
          qris_enabled: qrisEnabled,
          qris_string: qrisString.trim() || null,

          dana_enabled: danaEnabled,
          dana_number: danaNumber.trim() || null,

          gopay_enabled: gopayEnabled,
          gopay_number: gopayNumber.trim() || null,

          ovo_enabled: ovoEnabled,
          ovo_number: ovoNumber.trim() || null,

          shopeepay_enabled: shopeepayEnabled,
          shopeepay_number: shopeepayNumber.trim() || null,

          bank_enabled: bankEnabled,
          bank_name: bankName.trim() || null,
          bank_account_name: bankAccountName.trim() || null,
          bank_account_number: bankAccountNumber.trim() || null,

          updated_at: new Date().toISOString(),
        })

      if (error) {
        showDialog("Error", error.message)
        return
      }

      showDialog("Sukses", "Pengaturan pembayaran berhasil disimpan")
    } catch (error) {
      console.log(error)
      showDialog("Error", "Gagal menyimpan pengaturan pembayaran")
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#16A34A" />
      </View>
    )
  }

  const renderToggleHeader = (
    title: string,
    value: boolean,
    onChange: (v: boolean) => void
  ) => (
    <View style={styles.toggleRow}>
      <Text style={styles.toggleTitle}>{title}</Text>
      <Switch value={value} onValueChange={onChange} />
    </View>
  )

  return (
    <>
      <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
        <View style={styles.card}>
          {renderToggleHeader("Aktifkan QRIS", qrisEnabled, setQrisEnabled)}
          <TextInput
            style={styles.input}
            placeholder="Masukkan QRIS string"
            value={qrisString}
            onChangeText={setQrisString}
            multiline
          />
        </View>

        <View style={styles.card}>
          {renderToggleHeader("Aktifkan Dana", danaEnabled, setDanaEnabled)}
          <TextInput
            style={styles.input}
            placeholder="Nomor Dana"
            value={danaNumber}
            onChangeText={setDanaNumber}
          />
        </View>

        <View style={styles.card}>
          {renderToggleHeader("Aktifkan GoPay", gopayEnabled, setGopayEnabled)}
          <TextInput
            style={styles.input}
            placeholder="Nomor GoPay"
            value={gopayNumber}
            onChangeText={setGopayNumber}
          />
        </View>

        <View style={styles.card}>
          {renderToggleHeader("Aktifkan OVO", ovoEnabled, setOvoEnabled)}
          <TextInput
            style={styles.input}
            placeholder="Nomor OVO"
            value={ovoNumber}
            onChangeText={setOvoNumber}
          />
        </View>

        <View style={styles.card}>
          {renderToggleHeader("Aktifkan ShopeePay", shopeepayEnabled, setShopeePayEnabled)}
          <TextInput
            style={styles.input}
            placeholder="Nomor ShopeePay"
            value={shopeepayNumber}
            onChangeText={setShopeePayNumber}
          />
        </View>

        <View style={styles.card}>
          {renderToggleHeader("Aktifkan Bank", bankEnabled, setBankEnabled)}
          <TextInput
            style={styles.input}
            placeholder="Nama Bank"
            value={bankName}
            onChangeText={setBankName}
          />
          <TextInput
            style={styles.input}
            placeholder="Nama Pemilik Rekening"
            value={bankAccountName}
            onChangeText={setBankAccountName}
          />
          <TextInput
            style={styles.input}
            placeholder="Nomor Rekening"
            value={bankAccountNumber}
            onChangeText={setBankAccountNumber}
          />
        </View>

        <TouchableOpacity
          style={[styles.saveButton, saving && { opacity: 0.75 }]}
          onPress={saveSettings}
          disabled={saving}
        >
          <Text style={styles.saveButtonText}>
            {saving ? "Menyimpan..." : "Simpan Pengaturan"}
          </Text>
        </TouchableOpacity>
      </ScrollView>

      <AppDialog
        visible={dialogVisible}
        title={dialogTitle}
        message={dialogMessage}
        onClose={() => setDialogVisible(false)}
      />
    </>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#F8FAFC" },
  container: { padding: 16, paddingBottom: 30 },
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#F8FAFC" },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
  },
  toggleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  toggleTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#111827",
  },
  input: {
    minHeight: 52,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 10,
    backgroundColor: "#FFF",
  },
  saveButton: {
    minHeight: 54,
    borderRadius: 18,
    backgroundColor: "#16A34A",
    alignItems: "center",
    justifyContent: "center",
  },
  saveButtonText: {
    color: "#FFF",
    fontWeight: "800",
    fontSize: 15,
  },
})