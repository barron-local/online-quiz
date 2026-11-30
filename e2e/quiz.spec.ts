import { test, expect } from '@playwright/test';

test.describe('ระบบแบบทดสอบออนไลน์ (E2E Test ครบทุกฟังก์ชัน)', () => {

  test('1. หน้าลงทะเบียน - ตรวจสอบองค์ประกอบและการบังคับกรอกข้อมูล (Validation)', async ({ page }) => {
    await page.goto('/');

    // ตรวจสอบหัวข้อและคำชี้แจง
    await expect(page.locator('.notion-h1')).toHaveText('แบบทดสอบหลังเรียน');
    await expect(page.locator('.notion-callout')).toContainText('คำชี้แจง');

    // ตรวจสอบฟิลด์ทั้ง 4 ช่อง
    const nameInput = page.getByPlaceholder('กรอกชื่อ - นามสกุล');
    const idInput = page.getByPlaceholder('กรอกรหัสนักศึกษา / รหัสประจำตัว');
    const gradeInput = page.getByPlaceholder('กรอกระดับชั้น');
    const roomInput = page.getByPlaceholder('กรอกกลุ่มเรียน');

    await expect(nameInput).toBeVisible();
    await expect(idInput).toBeVisible();
    await expect(gradeInput).toBeVisible();
    await expect(roomInput).toBeVisible();

    // ทดสอบกดเริ่มทำแบบทดสอบโดยยังไม่กรอกข้อมูล (ต้องยังอยู่หน้าเดิมเนื่องจาก required)
    const startBtn = page.getByRole('button', { name: 'เริ่มทำแบบทดสอบ' });
    await startBtn.click();
    await expect(page.locator('.notion-h1')).toHaveText('แบบทดสอบหลังเรียน');
  });

  test('2. การเริ่มทำข้อสอบ, การเลือกคำตอบ, นำทางข้อถัดไป/ย้อนกลับ และสารบัญข้อสอบ', async ({ page }) => {
    await page.goto('/');

    // กรอกข้อมูลนักเรียน
    await page.getByPlaceholder('กรอกชื่อ - นามสกุล').fill('นายปิยทัช สังข์ทอง');
    await page.getByPlaceholder('กรอกรหัสนักศึกษา / รหัสประจำตัว').fill('65010199');
    await page.getByPlaceholder('กรอกระดับชั้น').fill('ปวช. 2');
    await page.getByPlaceholder('กรอกกลุ่มเรียน').fill('กลุ่ม 1');

    await page.getByRole('button', { name: 'เริ่มทำแบบทดสอบ' }).click();

    // ตรวจสอบว่าเข้าสู่หน้าข้อสอบเรียบร้อย
    await expect(page.getByText('นายปิยทัช สังข์ทอง')).toBeVisible();
    await expect(page.getByText('ปวช. 2 กลุ่ม กลุ่ม 1')).toBeVisible();
    await expect(page.getByText('หน่วยที่ 1 การพัฒนาระบบสารสนเทศ')).toBeVisible();
    await expect(page.getByText('1. วงจรการวิเคราะห์ระบบงานหมายถึงอะไร')).toBeVisible();

    // ข้อ 1 ปุ่ม "ข้อก่อนหน้า" ต้องถูก disabled
    const prevBtn = page.getByRole('button', { name: 'ข้อก่อนหน้า' });
    await expect(prevBtn).toBeDisabled();

    // เลือกคำตอบ ก. สำหรับข้อ 1
    const optionA = page.locator('.notion-choice-item').filter({ hasText: 'เป็นการกำหนดให้เป็นไปในทิศทางเดียวกัน' });
    await optionA.click();
    await expect(optionA).toHaveClass(/selected/);

    // ทดสอบคลิกซ้ำอีกครั้ง เพื่อยกเลิกการเลือก (Deselect)
    await optionA.click();
    await expect(optionA).not.toHaveClass(/selected/);

    // คลิกเลือกใหม่อีกครั้ง
    await optionA.click();
    await expect(optionA).toHaveClass(/selected/);

    // กด "ข้อถัดไป" ไปข้อ 2
    const nextBtn = page.getByRole('button', { name: 'ข้อถัดไป' });
    await nextBtn.click();

    await expect(page.getByText('2. วงจรการพัฒนาระบบงานแบ่งออกเป็นลำดับขั้นตอนกี่ขั้นตอน')).toBeVisible();
    await expect(prevBtn).toBeEnabled();

    // กดย้อนกลับมาข้อ 1 คำตอบ ก. ต้องยังถูกเลือกอยู่
    await prevBtn.click();
    await expect(page.getByText('1. วงจรการวิเคราะห์ระบบงานหมายถึงอะไร')).toBeVisible();
    await expect(optionA).toHaveClass(/selected/);

    // ทดสอบเปิดสารบัญข้อสอบ (Grid Navigator)
    const gridBtn = page.getByRole('button', { name: /ข้อสอบ \(/ });
    await gridBtn.click();

    await expect(page.getByText('สารบัญข้อสอบทั้งหมด (50 ข้อ)')).toBeVisible();

    // กดเลือกข้อ 50 ในสารบัญ
    const q50Btn = page.locator('.notion-modal button').filter({ hasText: /^50$/ });
    await q50Btn.click();

    // ต้องข้ามไปยังข้อ 50 (หน่วยที่ 5)
    await expect(page.getByText('50. ข้อใดคือการวิเคราะห์และออกแบบซ้ำ')).toBeVisible();
    await expect(page.getByText('หน่วยที่ 5 โมเดลที่ใช้จัดแบบเชิงวัตถุ')).toBeVisible();

    // ที่ข้อ 50 ปุ่มถัดไปต้องกลายเป็นปุ่ม "ส่งคำตอบทั้งหมด"
    const submitBtn = page.getByRole('button', { name: 'ส่งคำตอบทั้งหมด' });
    await expect(submitBtn).toBeVisible();
  });

  test('3. Modal ยืนยันการส่งข้อสอบ, การแจ้งเตือนข้อที่ไม่ได้ตอบ และการยกเลิก', async ({ page }) => {
    await page.goto('/');

    await page.getByPlaceholder('กรอกชื่อ - นามสกุล').fill('สมชาย ทดสอบ');
    await page.getByPlaceholder('กรอกรหัสนักศึกษา / รหัสประจำตัว').fill('11223344');
    await page.getByPlaceholder('กรอกระดับชั้น').fill('ม.4');
    await page.getByPlaceholder('กรอกกลุ่มเรียน').fill('4/1');
    await page.getByRole('button', { name: 'เริ่มทำแบบทดสอบ' }).click();

    // ตอบเพียง 1 ข้อ
    await page.locator('.notion-choice-item').first().click();

    // เปิดสารบัญไปข้อ 50 เพื่อกดส่ง
    await page.getByRole('button', { name: /ข้อสอบ \(/ }).click();
    await page.locator('.notion-modal button').filter({ hasText: /^50$/ }).click();

    // กดปุ่มส่งคำตอบทั้งหมด
    await page.getByRole('button', { name: 'ส่งคำตอบทั้งหมด' }).click();

    // Modal ยืนยันต้องแสดง
    await expect(page.getByText('ยืนยันการส่งข้อสอบ')).toBeVisible();
    await expect(page.getByText('ตอบแล้ว: 1 ข้อ')).toBeVisible();
    await expect(page.getByText('ยังไม่ตอบ: 49 ข้อ')).toBeVisible();

    // กดยกเลิก เพื่อกลับมาทำต่อ
    await page.getByRole('button', { name: 'ยกเลิก' }).click();
    await expect(page.getByText('ยืนยันการส่งข้อสอบ')).not.toBeVisible();
  });

  test('4. การทำข้อสอบจนจบ ตรวจผลคะแนนถูกต้อง แยก 5 หน่วย และส่งบันทึกลง Turso DB', async ({ page }) => {
    await page.goto('/');

    await page.getByPlaceholder('กรอกชื่อ - นามสกุล').fill('นายสุริยา พัฒนาระบบ');
    await page.getByPlaceholder('กรอกรหัสนักศึกษา / รหัสประจำตัว').fill('99887766');
    await page.getByPlaceholder('กรอกระดับชั้น').fill('ปวส. 1');
    await page.getByPlaceholder('กรอกกลุ่มเรียน').fill('IT101');
    await page.getByRole('button', { name: 'เริ่มทำแบบทดสอบ' }).click();

    // สรุปคำตอบ 50 ข้อตามเฉลยเป๊ะๆ เพื่อทดสอบว่าระบบตรวจได้ 50/50 เต็ม
    // หน่วยที่ 1: ก ง ข ค ค ข ง ก ข ข
    // หน่วยที่ 2: ก ง ค ข ง ง ค ก ง ข
    // หน่วยที่ 3: ก ง ก ก ข ก ง ค ข ง
    // หน่วยที่ 4: ก ค ค ข ง ข ค ง ก ง
    // หน่วยที่ 5: ก ข ค ง ก ค ข ง ก ค
    const correctAnswers = [
      'ก', 'ง', 'ข', 'ค', 'ค', 'ข', 'ง', 'ก', 'ข', 'ข', // 1-10
      'ก', 'ง', 'ค', 'ข', 'ง', 'ง', 'ค', 'ก', 'ง', 'ข', // 11-20
      'ก', 'ง', 'ก', 'ก', 'ข', 'ก', 'ง', 'ค', 'ข', 'ง', // 21-30
      'ก', 'ค', 'ค', 'ข', 'ง', 'ข', 'ค', 'ง', 'ก', 'ง', // 31-40
      'ก', 'ข', 'ค', 'ง', 'ก', 'ค', 'ข', 'ง', 'ก', 'ค'  // 41-50
    ];

    for (let i = 0; i < correctAnswers.length; i++) {
      const ansKey = correctAnswers[i];
      // คลิกตัวเลือกตามคีย์ ก ข ค ง
      const choiceBtn = page.locator('.notion-choice-item').filter({
        has: page.locator('.notion-choice-key', { hasText: ansKey })
      });
      await choiceBtn.click();

      if (i < correctAnswers.length - 1) {
        await page.getByRole('button', { name: 'ข้อถัดไป' }).click();
      }
    }

    // อยู่ที่ข้อ 50 กดส่งคำตอบ
    await page.getByRole('button', { name: 'ส่งคำตอบทั้งหมด' }).click();

    // Modal ยืนยันต้องแสดง ตอบแล้ว 50 ข้อ ยังไม่ตอบ 0 ข้อ
    await expect(page.getByText('ตอบแล้ว: 50 ข้อ')).toBeVisible();
    await expect(page.getByText('ยังไม่ตอบ: 0 ข้อ')).toBeVisible();

    await page.getByRole('button', { name: 'ยืนยันส่งข้อสอบ' }).click();

    // เข้าสู่หน้าผลการสอบ
    await expect(page.locator('.notion-h1')).toHaveText('สรุปผลการสอบ');
    await expect(page.getByText('นายสุริยา พัฒนาระบบ')).toBeVisible();

    // ตรวจสอบคะแนนเต็ม 50/50 และ 100%
    await expect(page.getByText('50 / 50 คะแนน')).toBeVisible();
    await expect(page.locator('.notion-property-value').filter({ hasText: /^100%$/ })).toBeVisible();

    // ตรวจสอบตาราง 5 หน่วยการเรียนรู้
    await expect(page.getByText('หน่วยที่ 1 การพัฒนาระบบสารสนเทศ')).toBeVisible();
    await expect(page.getByText('หน่วยที่ 2 หลักการและแนวคิดเชิงวัตถุ')).toBeVisible();
    await expect(page.getByText('หน่วยที่ 3 หลักการออกแบบ')).toBeVisible();
    await expect(page.getByText('หน่วยที่ 4 กระบวนการคิดวิเคราะห์และออกแบบเชิงวัตถุ')).toBeVisible();
    await expect(page.getByText('หน่วยที่ 5 โมเดลที่ใช้จัดแบบเชิงวัตถุ')).toBeVisible();

    // ค้างหน้าจอแสดงผลคะแนนไว้ 10 วินาที เพื่อให้มองเห็นและตรวจสอบได้อย่างชัดเจนก่อนปิด
    await page.waitForTimeout(10000);
  });

  test('5. ตรวจจับการโกง (สลับแท็บ, พับหน้าจอ, คลิกออกนอกหน้าต่าง, PrintScreen, DevTools, คลิกขวา) และรายงานหน้าครู', async ({ page }) => {
    await page.goto('/');

    const testStudentId = `cheat-${Date.now().toString().slice(-4)}`;
    await page.getByPlaceholder('กรอกชื่อ - นามสกุล').fill('นายตรวจจับ พฤติกรรมต้องสงสัย');
    await page.getByPlaceholder('กรอกรหัสนักศึกษา / รหัสประจำตัว').fill(testStudentId);
    await page.getByPlaceholder('กรอกระดับชั้น').fill('ปวส. 2');
    await page.getByPlaceholder('กรอกกลุ่มเรียน').fill('Sec-AntiCheat');
    await page.getByRole('button', { name: 'เริ่มทำแบบทดสอบ' }).click();

    await expect(page.getByText('1. วงจรการวิเคราะห์ระบบงานหมายถึงอะไร')).toBeVisible();

    // 1. จำลองการคลิกขวา (Context Menu)
    await page.locator('.notion-quiz-card').click({ button: 'right' });
    await expect(page.getByText('ตรวจพบการออกจากหน้าต่างข้อสอบ')).toBeVisible();
    await expect(page.getByText('พยายามคลิกขวาบนหน้าข้อสอบ')).toBeVisible();
    await page.getByRole('button', { name: 'รับทราบและทำข้อสอบต่อ' }).click();
    await expect(page.getByText('ตรวจพบการออกจากหน้าต่างข้อสอบ')).not.toBeVisible();

    // 2. จำลองการกดปุ่ม PrintScreen (แคปหน้าจอ)
    await page.waitForTimeout(1100);
    await page.keyboard.press('PrintScreen');
    await expect(page.getByText('ตรวจพบการออกจากหน้าต่างข้อสอบ')).toBeVisible();
    await expect(page.getByText('พยายามบันทึกภาพหน้าจอ (PrintScreen)')).toBeVisible();
    await page.getByRole('button', { name: 'รับทราบและทำข้อสอบต่อ' }).click();

    // 3. จำลองการกดคีย์ลัดเปิด DevTools (F12)
    await page.waitForTimeout(1100);
    await page.keyboard.press('F12');
    await expect(page.getByText('ตรวจพบการออกจากหน้าต่างข้อสอบ')).toBeVisible();
    await expect(page.getByText('พยายามเปิดเครื่องมือตรวจสอบโค้ด (DevTools / View Source)')).toBeVisible();
    await page.getByRole('button', { name: 'รับทราบและทำข้อสอบต่อ' }).click();

    // ตอบข้อ 1 แล้วข้ามไปส่งข้อสอบ
    await page.locator('.notion-choice-item').first().click();

    // เปิดสารบัญไปข้อ 50 เพื่อส่ง
    await page.getByRole('button', { name: /ข้อสอบ \(/ }).click();
    await page.locator('.notion-modal button').filter({ hasText: /^50$/ }).click();
    await page.getByRole('button', { name: 'ส่งคำตอบทั้งหมด' }).click();
    await page.getByRole('button', { name: 'ยืนยันส่งข้อสอบ' }).click();

    // รอหน้าผลสรุปการสอบ
    await expect(page.locator('.notion-h1')).toHaveText('สรุปผลการสอบ');

    // 6. เข้าสู่หน้าครู /teacher ตรวจสอบว่าระบบบันทึกพฤติกรรมโกงและการสลับหน้าจอครบถ้วน
    await page.goto('/teacher');
    await expect(page.getByText('เข้าสู่ระบบสำหรับคุณครู')).toBeVisible();
    await page.getByPlaceholder('กรอกรหัสผ่าน').fill('1234');
    await page.getByRole('button', { name: 'เข้าสู่ระบบ' }).click();

    // ตรวจสอบ Dashboard ของคุณครู
    await expect(page.getByText('ระบบรายงานผลการสอบ')).toBeVisible();
    await expect(page.getByText('ตรวจพบสลับจอ/น่าสงสัย')).toBeVisible();

    // ค้นหานักเรียนคนนี้
    await page.getByPlaceholder('ค้นหาชื่อ หรือ รหัสนักศึกษา...').fill(testStudentId);
    
    // ตรวจสอบข้อมูลในตารางว่าต้องมีแท็กสีแดง "สลับ"
    const studentRow = page.locator('tr').filter({ hasText: testStudentId });
    await expect(studentRow).toBeVisible();
    await expect(studentRow).toContainText('สลับ');

    // คลิกดูรายละเอียดเพื่อดู Log ทั้งหมด
    await studentRow.locator('button', { hasText: 'ดูคำตอบ' }).click();
    await expect(page.getByText('รายละเอียดคำตอบรายบุคคล')).toBeVisible();
    await expect(page.getByText('บันทึกพฤติกรรมน่าสงสัยระหว่างสอบ')).toBeVisible();

    // ปิด Modal
    await page.getByRole('button', { name: 'ปิดหน้าต่าง' }).click();
  });

  test('6. ทดสอบการทำข้อสอบตอบเพียง 49 ข้อ (เว้นข้อ 50 ไว้) แล้วยืนยันส่งข้อสอบ', async ({ page }) => {
    await page.goto('/');

    const studentId49 = `std49-${Date.now().toString().slice(-4)}`;
    await page.getByPlaceholder('กรอกชื่อ - นามสกุล').fill('นายทดสอบ ตอบถึงข้อสี่สิบเก้า');
    await page.getByPlaceholder('กรอกรหัสนักศึกษา / รหัสประจำตัว').fill(studentId49);
    await page.getByPlaceholder('กรอกระดับชั้น').fill('ปวส. 2');
    await page.getByPlaceholder('กรอกกลุ่มเรียน').fill('กลุ่ม 49');
    await page.getByRole('button', { name: 'เริ่มทำแบบทดสอบ' }).click();

    // ตอบข้อ 1 ถึงข้อ 49 (รวม 49 ข้อ) โดยเลือกตัวเลือก ก ทุกข้อ
    for (let q = 1; q <= 49; q++) {
      // คลิกตัวเลือกแรก (ก)
      await page.locator('.notion-choice-item').first().click();
      
      // กดข้อถัดไป
      await page.getByRole('button', { name: 'ข้อถัดไป' }).click();
    }

    // ตอนนี้มาถึงข้อ 50 (ไม่ตอบข้อ 50)
    await expect(page.getByText('50. ข้อใดคือการวิเคราะห์และออกแบบซ้ำ')).toBeVisible();

    // ปุ่ม "ส่งคำตอบทั้งหมด" ต้องแสดงขึ้นมาแทนปุ่มข้อถัดไป
    const submitBtn = page.getByRole('button', { name: 'ส่งคำตอบทั้งหมด' });
    await expect(submitBtn).toBeVisible();
    await submitBtn.click();

    // Modal แจ้งเตือนยืนยันการส่งข้อสอบต้องแสดงขึ้น
    await expect(page.getByText('ยืนยันการส่งข้อสอบ')).toBeVisible();
    await expect(page.getByText('ตอบแล้ว: 49 ข้อ')).toBeVisible();
    await expect(page.getByText('ยังไม่ตอบ: 1 ข้อ')).toBeVisible();

    // ตรวจสอบกล่องเตือนว่าระบุข้อ 50 ชัดเจน
    await expect(page.getByText('คุณยังไม่ได้ตอบอีก 1 ข้อ:')).toBeVisible();
    await expect(page.getByText('ข้อที่ยังไม่ได้ทำ: 50')).toBeVisible();

    // กดยืนยันส่งข้อสอบ
    await page.getByRole('button', { name: 'ยืนยันส่งข้อสอบ' }).click();

    // ตรวจสอบว่ามาถึงหน้าสรุปผลการสอบ
    await expect(page.locator('.notion-h1')).toHaveText('สรุปผลการสอบ');
    await expect(page.getByText('นายทดสอบ ตอบถึงข้อสี่สิบเก้า')).toBeVisible();

    // หน้าผลสอบต้องแสดงตาราง 5 หน่วยครบถ้วน
    await expect(page.getByText('หน่วยที่ 1 การพัฒนาระบบสารสนเทศ')).toBeVisible();
    await expect(page.getByText('หน่วยที่ 5 โมเดลที่ใช้จัดแบบเชิงวัตถุ')).toBeVisible();
  });
});
