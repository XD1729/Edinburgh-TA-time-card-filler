# TA Time Card Filler (Chrome / Edge extension)

Fills the monthly Oracle Fusion TA time card from a weekly schedule.

## 安装 / Install (once)
1. Unzip `TA-TimeCard-Filler.zip` to a folder and keep that folder.
2. Chrome/Edge → `chrome://extensions` (Edge: `edge://extensions`) → turn on **Developer mode**.
3. **Load unpacked** → choose the unzipped `TA-TimeCard-Filler` folder.
4. Click the puzzle icon and pin “TA Time Card Filler”.

## 使用 / Use (every month)
1. Open the new (blank) time card page as usual, so you can see the grid.
2. Click the extension icon. First time only: enter your **Assignment** (start of the number, e.g. `E279104`) and add one line per row you want on the card:
   - **Course name** – exactly as in the Course Codes dropdown
   - **Work category** – Demonstrating, Development, Lecturing, Marking, Other Work Types, Preparation Time, Research, Teaching, Tutor: Honours, Tutoring
   - tick the **weekdays** and enter the **hours per day**
   - (Different hours on different days = separate lines.)
3. Click **Fill current page**. A blue bar appears at the top of the page; do not click in the page until it turns green (about 2–4 minutes). **Stop** cancels.
4. Check the card, then press Save yourself.

The interface is English by default; the **中文 / English** button at the top right of the popup switches language (remembered, and the progress bar on the page follows it). Settings are remembered. “Share / back up settings” lets you copy your schedule to someone else.

## 注意 / Notes
- The month is read from the page (“Time Card Period …”), so nothing to change between months.
- Safe to run again on the same card: cells that are already right are skipped, other day cells in those rows are cleared.
- If a name is ambiguous (e.g. `Tutor` matches both “Tutor: Honours” and “Tutoring”) it stops and asks for the full name.
- Written for the Oracle Fusion “Redwood” time card grid. If Oracle changes the page, it may need an update.

---

# 中文说明

## 简介

TA Time Card Filler 是一个 Chrome / Edge 浏览器扩展，用于按周排班自动填写 Oracle Fusion 中当月的 TA 工时卡。

## 安装

1. 解压 `TA-TimeCard-Filler.zip`，并保留解压后的文件夹。
2. 打开 Chrome 的 `chrome://extensions` 或 Edge 的 `edge://extensions`。
3. 开启右上角的 **开发者模式**。
4. 点击 **加载已解压的扩展程序**，选择解压后的 `TA-TimeCard-Filler` 文件夹。
5. 点击浏览器右上角的拼图图标，并固定“TA Time Card Filler”。

## 使用方法

1. 正常打开一个新建的空白工时卡页面，并确保工时卡表格可见。
2. 点击扩展图标。首次使用时，需要填写以下内容：
   - **Assignment**：输入编号开头，例如 `E279104`
   - 为卡片中需要填写的每一行课程添加一条排班：
     - **Course name**：课程名称必须与 Course Codes 下拉菜单中的名称完全一致
     - **Work category**：可选择 Demonstrating、Development、Lecturing、Marking、Other Work Types、Preparation Time、Research、Teaching、Tutor: Honours 或 Tutoring
     - 勾选工作日，并填写每天的小时数
     - 不同工作日的小时数不同，请拆分成不同的排班行
3. 点击 **Fill current page**。页面顶部会出现蓝色进度条；在进度条变为绿色之前不要点击页面，预计耗时约 2–4 分钟。可随时点击 **Stop** 取消。
4. 检查工时卡内容，然后自行点击 Save 保存。

弹窗默认使用英文，可点击右上角的 **中文 / English** 按钮切换语言。语言选择会被记住，页面进度条也会使用相同语言。设置会自动保存。“Share / back up settings”可复制排班设置并分享给其他人。

## 注意事项

- 扩展会从页面的“Time Card Period …”信息读取月份，无需每个月手动修改月份。
- 可在同一张工时卡上重复运行：数值已经正确的单元格会跳过；所选行中其他工作日的单元格会被清除。
- 如果课程名称或工作类别存在歧义（例如 `Tutor` 同时匹配“Tutor: Honours”和“Tutoring”），扩展会停止并要求填写完整名称。
- 本扩展针对 Oracle Fusion 的 “Redwood” 工时卡表格编写。如果 Oracle 更新页面布局，可能需要更新扩展。
