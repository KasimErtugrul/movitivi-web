// Supabase hata kodlarını Türkçe, kullanıcıya gösterilebilir mesajlara çevirir.
interface SupabaseErrorLike {
  code?: string;
  message?: string;
  details?: string | null;
  hint?: string | null;
}

export function mapSupabaseError(error: SupabaseErrorLike): string {
  switch (error.code) {
    case "42501":
      return "Bu işlem için yetkin yok ya da giriş yapmalısın.";
    case "23505":
      return "Bu kayıt zaten var — aynı içeriğe ikinci bir tavsiye/şikayet gönderilemez.";
    case "23514":
      return "Metin boş olamaz ya da çok uzun; lütfen kontrol et.";
    case "PGRST116":
      return "İstenen kayıt bulunamadı.";
    case "P0001":
      // İş kuralı ihlalleri: mesaj veritabanından Türkçe gelir, doğrudan gösterilir.
      return error.message || "İşlem kural ihlali nedeniyle yapılamadı.";
    default:
      if (/rate|flood/i.test(error.message ?? "")) {
        return "Çok hızlı gönderim yapıyorsun; biraz bekleyip tekrar dene.";
      }
      return error.message?.startsWith("şu hata:")
        ? error.message
        : (error.message || "Beklenmeyen bir hata oluştu, lütfen tekrar dene.");
  }
}
