package com.plantcare.server.service.implement;

import com.plantcare.server.service.interfaces.MailService;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class MailServiceImpl implements MailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username:}")
    private String fromEmail;

    @Async
    @Override
    public void sendOtpEmail(String toEmail, String otp) {
        try {
            if (fromEmail == null || fromEmail.isBlank()) {
                log.warn("Chưa cấu hình MAIL_USERNAME. Mô phỏng gửi mã OTP: [{}] đến email: [{}]", otp, toEmail);
                return;
            }

            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(fromEmail, "PlantCare Support");
            helper.setTo(toEmail);
            helper.setSubject("[PlantCare] Mã xác nhận đặt lại mật khẩu");

            String htmlContent = """
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 24px; border: 1px solid #e0e0e0; border-radius: 12px; background-color: #ffffff;">
                    <div style="text-align: center; margin-bottom: 24px;">
                        <h2 style="color: #15803d; margin: 0;">🌱 PlantCare</h2>
                        <p style="color: #666; font-size: 14px;">Hệ thống chăm sóc & chuẩn đoán bệnh cây trồng</p>
                    </div>
                    <div style="padding: 16px 0; border-top: 1px solid #eee; border-bottom: 1px solid #eee;">
                        <p style="font-size: 16px; color: #333;">Xin chào,</p>
                        <p style="font-size: 15px; color: #555; line-height: 1.5;">
                            Chúng tôi đã nhận được yêu cầu đặt lại mật khẩu cho tài khoản PlantCare liên kết với email này. Vui lòng sử dụng mã OTP dưới đây để hoàn tất:
                        </p>
                        <div style="text-align: center; margin: 24px 0;">
                            <span style="display: inline-block; font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #16a34a; background-color: #f0fdf4; padding: 12px 28px; border-radius: 8px; border: 1px dashed #22c55e;">
                                %s
                            </span>
                        </div>
                        <p style="font-size: 14px; color: #ef4444; margin-top: 10px;">
                            * Mã xác nhận này có hiệu lực trong vòng <strong>5 phút</strong>.
                        </p>
                        <p style="font-size: 14px; color: #777;">
                            Nếu bạn không yêu cầu hành động này, vui lòng bỏ qua email hoặc đổi mật khẩu để bảo vệ tài khoản.
                        </p>
                    </div>
                    <div style="margin-top: 20px; text-align: center; font-size: 12px; color: #999;">
                        © 2026 PlantCare. Mọi quyền được bảo lưu.
                    </div>
                </div>
            """.formatted(otp);

            helper.setText(htmlContent, true);
            mailSender.send(message);
            log.info("Đã gửi mã OTP thành công tới: {}", toEmail);

        } catch (Exception e) {
            log.error("Lỗi khi gửi email OTP tới {}: {}", toEmail, e.getMessage());
            // Vẫn log mã OTP ra console để môi trường dev/test không bị nghẽn nếu chưa có App Password Gmail
            log.info("MÃ OTP DỰ PHÒNG (DEV/TEST): [{}] CHO EMAIL: [{}]", otp, toEmail);
        }
    }
}

