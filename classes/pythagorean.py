from manim import *


class PythagoreanTheorem(Scene):
    def create_triangle_at_corner(self, corner, x, y, orientation):
        """
        创建一个三角形及其标签
        corner: 直角顶点位置
        x, y: 两条直角边长度
        orientation: 0=左下, 1=右下(90度), 2=右上(90度), 3=左上(-90度)
        """
        if orientation == 0:  # 左下
            v1, v2, v3 = corner, corner + RIGHT * x, corner + UP * y
            la = (v1 + v3) / 2 + LEFT * 0.3  # a边在左侧
            lb = (v1 + v2) / 2 + DOWN * 0.3  # b边在底部
            lc = (v2 + v3) / 2 + UP * 0.3 + RIGHT * 0.3
        elif orientation == 1:  # 右下（90度）
            v1, v2, v3 = corner, corner + UP * x, corner + LEFT * y
            la = (v1 + v3) / 2 + DOWN * 0.3  # a边在右侧
            lb = (v1 + v2) / 2 + RIGHT * 0.3  # b边在底部
            lc = (v2 + v3) / 2 + UP * 0.3 + LEFT * 0.3
        elif orientation == 2:  # 右上（180度）
            v1, v2, v3 = corner, corner + DOWN * y, corner + LEFT * x
            la = (v1 + v2) / 2 + RIGHT * 0.3  # a边在上方
            lb = (v1 + v3) / 2 + UP * 0.3  # b边在右侧
            lc = (v2 + v3) / 2 + DOWN * 0.3 + LEFT * 0.3
        else:  # 左上（-90度）
            v1, v2, v3 = corner, corner + DOWN * x, corner + RIGHT * y
            la = (v1 + v3) / 2 + UP * 0.3  # a边在上方
            lb = (v1 + v2) / 2 + LEFT * 0.3  # b边在左侧
            lc = (v2 + v3) / 2 + DOWN * 0.3 + RIGHT * 0.3

        tri = Polygon(v1, v2, v3, color=BLUE, fill_opacity=0.3, stroke_width=3)
        label_a = MathTex("a", color=WHITE, font_size=36).move_to(la)
        label_b = MathTex("b", color=WHITE, font_size=36).move_to(lb)
        label_c = MathTex("c", color=WHITE, font_size=36).move_to(lc)
        return VGroup(tri, label_a, label_b, label_c)

    def construct(self):
        # dot = Dot(point=ORIGIN)
        # self.add(dot)

        subtitle = Text("聪明的你随手画了个直角三角形", font_size=18).to_edge(DOWN)

        # ========== 画直角三角形 ==========
        # 创建直角三角形，直角在左下角
        x, y = 2, 1.5  # 两条直角边长度

        # 三角形的三个顶点（先在原点创建）
        P1 = ORIGIN  # 直角顶点
        P2 = P1 + RIGHT * x  # 水平向右
        P3 = P1 + UP * y  # 垂直向上

        triangle = Polygon(P1, P2, P3, color=BLUE, fill_opacity=0.3, stroke_width=3)
        triangle.move_to(ORIGIN)  # 将三角形的几何中心移到屏幕中心
        self.play(DrawBorderThenFill(triangle), FadeIn(subtitle))

        # ========== 依次高亮三条边并标注 ==========
        # 获取三角形移动后的顶点位置
        vertices = triangle.get_vertices()
        v1, v2, v3 = vertices[0], vertices[1], vertices[2]

        # 创建标签
        label_a = MathTex("a", color=WHITE, font_size=36).move_to(
            (v3 + v1) / 2 + LEFT * 0.3
        )
        label_b = MathTex("b", color=WHITE, font_size=36).move_to(
            (v1 + v2) / 2 + DOWN * 0.3
        )
        label_c = MathTex("c", color=WHITE, font_size=36).move_to(
            (v2 + v3) / 2 + UP * 0.3 + RIGHT * 0.3
        )

        # 创建整个三角形路径用于闪光（只闪光边，不填充）
        flash_triangle = (
            triangle.copy().set_stroke(width=4, color=WHITE).set_fill(opacity=0)
        )

        new_subtitle = Text("并标记三条边为 a、b、c", font_size=18).to_edge(DOWN)
        # 同时执行：三角形闪光 + 三个标签淡入
        self.play(
            ShowPassingFlash(flash_triangle, time_width=0.3, run_time=1),
            FadeIn(label_a),
            FadeOut(subtitle),
            FadeIn(new_subtitle),
        )
        self.play(FadeIn(label_b))
        self.play(FadeIn(label_c))
        subtitle = new_subtitle  # 更新当前字幕

        self.wait()

        # 将三角形和标签组合成一个整体，方便后续复制
        triangle_with_labels = VGroup(triangle, label_a, label_b, label_c)

        # ========== 复制三角形并移动 ==========
        # 复制一个三角形
        triangle_2 = triangle_with_labels.copy()

        # 计算移动距离：三角形宽度的一半 + 间距的一半
        # 三角形宽度约为 a (2)，间距为 b (1.5)
        shift_distance = x / 2 + y / 2

        new_subtitle = Text("然后复制三个一模一样的三角形", font_size=18).to_edge(DOWN)
        # 原三角形向左移，新三角形向右移，使中心在两者之间
        self.play(
            triangle_with_labels.animate.shift(LEFT * shift_distance),
            triangle_2.animate.shift(RIGHT * shift_distance),
            FadeOut(subtitle),
            FadeIn(new_subtitle),
        )
        subtitle = new_subtitle  # 更新当前字幕

        # ========== 复制下方的两个三角形 ==========
        # 复制左右两个三角形
        triangle_3 = triangle_with_labels.copy()
        triangle_4 = triangle_2.copy()

        # 计算垂直移动距离：三角形高度的一半 + 间距的一半
        # 三角形高度约为 b (1.5)，间距也为 b
        vertical_shift = y / 2 + 0.2
        # 上方两个向上移，下方两个向下移，使中心在四个三角形的中心
        self.play(
            triangle_with_labels.animate.shift(UP * vertical_shift),
            triangle_2.animate.shift(UP * vertical_shift),
            triangle_3.animate.shift(DOWN * vertical_shift),
            triangle_4.animate.shift(DOWN * vertical_shift),
        )
        self.wait()

        # ========== 旋转四个三角形组成正方形 ==========
        # 大正方形边长为 a+b
        side = x + y
        half_side = side / 2

        # 计算四个角的目标位置（直角顶点应该在的位置）
        corner_bl = ORIGIN + LEFT * half_side + DOWN * half_side  # 左下
        corner_br = ORIGIN + RIGHT * half_side + DOWN * half_side  # 右下
        corner_tr = ORIGIN + RIGHT * half_side + UP * half_side  # 右上
        corner_tl = ORIGIN + LEFT * half_side + UP * half_side  # 左上

        # 使用 create_triangle_at_corner 创建正确位置和方向的目标三角形
        target_3 = self.create_triangle_at_corner(corner_bl, x, y, 0)  # 左下，0度
        target_4 = self.create_triangle_at_corner(corner_br, x, y, 1)  # 右下，90度
        target_2 = self.create_triangle_at_corner(corner_tr, x, y, 2)  # 右上，180度
        target_1 = self.create_triangle_at_corner(corner_tl, x, y, 3)  # 左上，-90度

        new_subtitle = Text(
            "此时机智的你发现只要旋转一下, 就可以合体成一个大正方形", font_size=18
        ).to_edge(DOWN)
        # 使用 Transform 执行变换
        self.play(
            Transform(triangle_3, target_3),
            Transform(triangle_4, target_4),
            Transform(triangle_2, target_2),
            Transform(triangle_with_labels, target_1),
            FadeOut(subtitle),
            FadeIn(new_subtitle),
            run_time=2,
        )
        subtitle = new_subtitle  # 更新当前字幕

        self.wait()

        # ========== 标注大正方形的边长为 a+b ==========
        # 淡出所有三角形上的标签
        all_labels = VGroup(
            triangle_3[1],
            triangle_3[2],  # 左下的 a, b
            triangle_4[1],
            triangle_4[2],  # 右下的 a, b
            triangle_2[1],
            triangle_2[2],  # 右上的 a, b
            triangle_with_labels[1],
            triangle_with_labels[2],  # 左上的 a, b
        )

        # 计算大正方形每条边的中点（外侧）
        offset = 0.5  # 向外偏移距离
        left_pos = ORIGIN + LEFT * (half_side + offset)
        bottom_pos = ORIGIN + DOWN * (half_side + offset)
        right_pos = ORIGIN + RIGHT * (half_side + offset)
        top_pos = ORIGIN + UP * (half_side + offset)

        # 创建四条边的 a+b 标签
        label_left = MathTex("a", "+", "b", font_size=36).move_to(left_pos)
        label_bottom = MathTex("a", "+", "b", font_size=36).move_to(bottom_pos)
        label_right = MathTex("a", "+", "b", font_size=36).move_to(right_pos)
        label_top = MathTex("a", "+", "b", font_size=36).move_to(top_pos)

        new_subtitle = Text(
            "你定睛一看：大正方形边长正好是 a + b", font_size=18
        ).to_edge(DOWN)
        # 淡出旧标签，淡入新标签
        self.play(
            FadeOut(all_labels),
            FadeIn(label_left, label_bottom, label_right, label_top),
            FadeOut(subtitle),
            FadeIn(new_subtitle),
            run_time=1.5,
        )
        subtitle = new_subtitle

        # 显式设置所有标签的透明度为0，确保在后续动画中保持隐藏
        for label in all_labels:
            label.set_opacity(0)

        self.wait()
        # ========== 移动图形到右侧并在左侧显示面积公式 ==========
        # 将所有元素组合（四个三角形VGroup包含隐藏的标签 + 边长标签）
        scale_big_square = VGroup(
            triangle_3,
            triangle_4,
            triangle_2,
            triangle_with_labels,
            label_left,
            label_bottom,
            label_right,
            label_top,
        )

        # 复制一份不带标签的图形用于左侧展示
        square_copy = VGroup(
            triangle_3[0].copy(),  # 只复制三角形，不要标签
            triangle_4[0].copy(),
            triangle_2[0].copy(),
            triangle_with_labels[0].copy(),
        )

        # 右侧位置：右半边屏幕的正中间
        right_position = ORIGIN + RIGHT * 4
        # 缩放比例
        scale_factor = 0.8

        new_subtitle = Text("面积嘛，自然是 (a + b)²", font_size=18).to_edge(DOWN)
        # 缩小并移动原图形到右侧
        self.play(
            scale_big_square.animate.scale(scale_factor).move_to(right_position),
            FadeOut(subtitle),
            FadeIn(new_subtitle),
            run_time=1.5,
        )
        subtitle = new_subtitle

        # 在左上角显示面积公式
        # 左侧位置：屏幕左上角
        left_position = ORIGIN + LEFT * 4

        formula_scale_factor = 0.2
        # 缩小复制的正方形
        square_copy.rotate(-1 * DEGREES).scale(formula_scale_factor).move_to(left_position)

        # 创建等号和面积公式
        equals_sign = MathTex("=", font_size=32).next_to(square_copy, RIGHT, buff=0.3)
        area_formula = MathTex("(a+b)^2", font_size=32).next_to(
            equals_sign, RIGHT, buff=0.2
        )

        # 显示左侧的图形和公式
        self.play(
            FadeIn(square_copy), Write(equals_sign), Write(area_formula), run_time=1.5
        )

        first_formula = VGroup(square_copy, equals_sign, area_formula)

        self.wait()

        # ========== 创建小正方形 ========== 

        # 中间的小正方形（边长为斜边 c 的长度，需要乘以缩放因子）
        c = (x**2 + y**2) ** 0.5  # 计算斜边长度
        small_square = Square(
            side_length=c * scale_factor, color=YELLOW, fill_opacity=0.3, stroke_width=3
        ).rotate(53 * DEGREES)
        small_square.move_to(scale_big_square.get_center())

        # 收集所有三角形的 c 标签
        c_labels = VGroup(
            triangle_3[3], triangle_4[3], triangle_2[3], triangle_with_labels[3]
        )

        # 在小正方形中心创建面积公式 c²
        c_squared_label = MathTex("c^2", color=WHITE, font_size=28).move_to(
            small_square.get_center()
        )

        new_subtitle = Text(
            "不过重点来了——中间居然空出了一块“神秘区域”", font_size=18
        ).to_edge(DOWN)
        # 显示小正方形，同时隐藏 c 标签，显示 c² 标签
        self.play(
            DrawBorderThenFill(small_square, run_time=3),
            FadeOut(c_labels),
            FadeIn(c_squared_label),
            FadeOut(subtitle),
            FadeIn(new_subtitle, run_time=1.0),
            run_time=2,
        )
        subtitle = new_subtitle

        new_subtitle = Text(
            "是一个小正方形，边长刚好是 c，面积就是 c²”", font_size=18
        ).to_edge(DOWN)

        small_square_copy = small_square.copy()
        ss_equals_sign = equals_sign.copy()
        small_square_area = MathTex("c^2", font_size=32)
        self.play(first_formula.animate.shift(UP * 0.5))
        self.play(
            small_square_copy.animate.scale(
                formula_scale_factor / scale_factor
            ).next_to(first_formula, DOWN, buff=0.5, aligned_edge=LEFT)
        )
        self.play(ss_equals_sign.animate.next_to(small_square_copy, RIGHT, buff=0.3))
        self.play(
            Write(small_square_area.next_to(ss_equals_sign, RIGHT, buff=0.3)),
            FadeOut(subtitle),
            FadeIn(new_subtitle, run_time=1.0),
            run_time=1.0,
        )
        subtitle = new_subtitle

        small_square_area_formula = VGroup(
            small_square_copy, ss_equals_sign, small_square_area
        )

        self.wait()

        # ========== 第二个公式 ==========

        new_subtitle = Text("机智的你眉头一皱，发现事情并不简单", font_size=18).to_edge(
            DOWN
        )
        self.play(
            FadeOut(subtitle),
            FadeIn(new_subtitle, run_time=1.0),
            run_time=1.0,
        )
        subtitle = new_subtitle

        self.play(
            first_formula.animate.shift(UP * 0.5),
            small_square_area_formula.animate.shift(UP * 0.5),
            run_time=0.5,
        )

        new_subtitle = Text(
            "大正方形的面积 = 四个直角三角形的面积 + 小正方形的面积", font_size=18
        ).to_edge(DOWN)

        second_square_copy = square_copy.copy()
        second_equals_sign = equals_sign.copy()
        triangle_copy = triangle_3[0].copy()
        small_square_copy2 = small_square.copy()

        # 将第二个公式的元素移动到正确位置
        second_square_copy.next_to(
            small_square_area_formula, DOWN, buff=0.5, aligned_edge=LEFT
        )
        second_equals_sign.next_to(second_square_copy, RIGHT, buff=0.3)
        triangle_copy.next_to(second_equals_sign, RIGHT, buff=0.3)

        self.play(
            FadeIn(second_square_copy),
            FadeIn(second_equals_sign),
            FadeOut(subtitle),
            FadeIn(new_subtitle, run_time=1.0),
            run_time=0.5,
        )

        # 移动三角形到等号右侧
        target_pos = second_equals_sign.get_right()
        self.play(
            triangle_copy.animate.scale(0.6).move_to(
                target_pos + triangle_copy.get_center() - triangle_copy.get_left()
            ),
            run_time=0.8,
        )

        # 在三角形右侧添加"乘以 4"
        times_four = MathTex("\\times", "4", font_size=32).next_to(
            triangle_copy, RIGHT, buff=0.2
        )
        self.play(Write(times_four), run_time=0.3)

        # 添加加号和小正方形
        plus_sign = MathTex("+", font_size=32).next_to(times_four, RIGHT, buff=0.3)
        self.play(Write(plus_sign), run_time=0.3)

        # 缩放并移动小正方形到加号右侧
        self.play(
            small_square_copy2.animate.scale(
                formula_scale_factor / scale_factor
            ).next_to(plus_sign, RIGHT, buff=0.3),
            run_time=0.8,
        )

        subtitle = new_subtitle
        self.wait()

        # ========== 第三个公式：单个三角形面积 ==========
        new_subtitle = Text("一个三角形面积是 ½ × a × b", font_size=18).to_edge(DOWN)

        # 将前两个公式组合并上移
        second_formula = VGroup(
            second_square_copy,
            second_equals_sign,
            triangle_copy,
            times_four,
            plus_sign,
            small_square_copy2,
        )

        self.play(
            first_formula.animate.shift(UP * 0.5),
            small_square_area_formula.animate.shift(UP * 0.5),
            second_formula.animate.shift(UP * 0.5),
            FadeOut(subtitle),
            FadeIn(new_subtitle),
            run_time=0.8,
        )
        subtitle = new_subtitle

        # 复制一个三角形并创建第三个公式
        third_triangle = triangle_copy.copy()
        third_equals_sign = equals_sign.copy()

        # 定位第三个公式
        third_triangle.next_to(second_formula, DOWN, buff=0.5, aligned_edge=LEFT)
        third_equals_sign.next_to(third_triangle, RIGHT, buff=0.3)

        self.play(
            FadeIn(third_triangle),
            FadeIn(third_equals_sign),
            run_time=0.5,
        )

        # 添加面积公式 ½ × a × b
        triangle_area = MathTex(
            "\\frac{1}{2}", "\\times", "a", "\\times", "b", font_size=32
        ).next_to(third_equals_sign, RIGHT, buff=0.3)
        self.play(Write(triangle_area), run_time=1.0)

        self.wait()

        # ========== 在第三个公式两侧添加"乘以4" ==========
        new_subtitle = Text("四个就是 2ab", font_size=18).to_edge(DOWN)

        # 在三角形右侧添加 × 4
        times_four_left = MathTex("\\times", "4", font_size=32).next_to(
            third_triangle, RIGHT, buff=0.15
        )

        # 调整后续元素位置
        third_equals_sign.next_to(times_four_left, RIGHT, buff=0.3)
        triangle_area.next_to(third_equals_sign, RIGHT, buff=0.3)

        # 在公式右侧添加 × 4
        times_four_right = MathTex("\\times", "4", font_size=32).next_to(
            triangle_area, RIGHT, buff=0.2
        )

        self.play(
            FadeIn(times_four_left),
            third_equals_sign.animate.next_to(times_four_left, RIGHT, buff=0.3),
            triangle_area.animate.next_to(third_equals_sign, RIGHT, buff=0.3),
            FadeIn(times_four_right),
            FadeOut(subtitle),
            FadeIn(new_subtitle),
            run_time=0.8,
        )
        subtitle = new_subtitle

        # 高亮约分并转换为 2ab
        # 创建新的简化公式 2ab（包含两侧的 4）
        simplified_formula = MathTex("2", "a", "b", font_size=32)
        simplified_formula.move_to(
            VGroup(times_four_left, triangle_area, times_four_right).get_center()
        )

        # 高亮当前公式进行约分
        self.play(
            times_four_left.animate.set_color(YELLOW),
            triangle_area.animate.set_color(YELLOW),
            times_four_right.animate.set_color(YELLOW),
            run_time=0.5,
        )

        # 约分变换为 2ab，同时淡出两侧的 × 4
        self.play(
            times_four_left.animate.set_color(WHITE),
            Transform(triangle_area, simplified_formula),
            FadeOut(times_four_right),
            run_time=1.0,
        )

        self.wait()

        # ========== 组合最终公式：(a+b)² = c² + 2ab ==========
        new_subtitle = Text(
            "于是一个等式浮现在你的脑海中：(a + b)² = c² + 2ab", font_size=18
        ).to_edge(DOWN)

        self.play(
            FadeOut(subtitle),
            FadeIn(new_subtitle),
            run_time=0.5,
        )
        subtitle = new_subtitle

        # 创建最终公式的各个部分
        final_left = area_formula.copy()
        final_equals = MathTex("=", font_size=32)
        final_c_squared = small_square_area.copy()
        final_plus = MathTex("+", font_size=32)
        final_2ab = triangle_area.copy()

        # 定位最终公式到屏幕左侧
        final_left.move_to(ORIGIN + LEFT * 4)
        final_equals.next_to(final_left, RIGHT, buff=0.3)
        final_c_squared.next_to(final_equals, RIGHT, buff=0.3)
        final_plus.next_to(final_c_squared, RIGHT, buff=0.3)
        final_2ab.next_to(final_plus, RIGHT, buff=0.3)

        # 移动元素到最终位置，同时淡出不需要的公式元素
        self.play(
            # 移动需要的元素
            Transform(area_formula, final_left),
            Transform(small_square_area, final_c_squared),
            Transform(triangle_area, final_2ab),
            # 淡出不需要的元素
            FadeOut(square_copy),
            FadeOut(equals_sign),
            FadeOut(small_square_copy),
            FadeOut(ss_equals_sign),
            FadeOut(second_square_copy),
            FadeOut(second_equals_sign),
            FadeOut(triangle_copy),
            FadeOut(times_four),
            FadeOut(plus_sign),
            FadeOut(small_square_copy2),
            FadeOut(third_triangle),
            FadeOut(third_equals_sign),
            FadeOut(times_four_left),
            run_time=1.5,
        )

        # 显示等号和加号
        self.play(
            FadeIn(final_equals),
            FadeIn(final_plus),
            run_time=0.5,
        )

        # 创建最终公式组
        final_formula = VGroup(
            area_formula, final_equals, small_square_area, final_plus, triangle_area
        )

        self.wait()

        self.play(
            final_formula.animate.shift(UP * 0.5),
        )

        # ========== 展开 (a+b)² 并上移公式 ==========

        # 创建第二行公式：a² + b² + 2ab = c² + 2ab
        second_left_a_squared = MathTex("a^2", font_size=32)
        second_left_plus1 = MathTex("+", font_size=32)
        second_left_b_squared = MathTex("b^2", font_size=32)
        second_left_plus2 = MathTex("+", font_size=32)
        second_left_2ab = MathTex("2ab", font_size=32)
        second_equals = MathTex("=", font_size=32)
        second_right_c_squared = MathTex("c^2", font_size=32)
        second_right_plus = MathTex("+", font_size=32)
        second_right_2ab = MathTex("2ab", font_size=32)

        # 定位第二行公式在第一行下方，左对齐
        second_left_a_squared.next_to(final_formula, DOWN, buff=0.8, aligned_edge=LEFT)
        second_left_plus1.next_to(second_left_a_squared, RIGHT, buff=0.2)
        second_left_b_squared.next_to(second_left_plus1, RIGHT, buff=0.2)
        second_left_plus2.next_to(second_left_b_squared, RIGHT, buff=0.2)
        second_left_2ab.next_to(second_left_plus2, RIGHT, buff=0.2)
        second_equals.next_to(second_left_2ab, RIGHT, buff=0.3)
        second_right_c_squared.next_to(second_equals, RIGHT, buff=0.3)
        second_right_plus.next_to(second_right_c_squared, RIGHT, buff=0.2)
        second_right_2ab.next_to(second_right_plus, RIGHT, buff=0.2)

        new_subtitle = Text(
            "聪明的你迅速将左边展开得到：a² + 2ab + b² = c² + 2ab", font_size=18
        ).to_edge(DOWN)

        self.play(
            FadeOut(subtitle),
            FadeIn(new_subtitle),
            run_time=0.5,
        )
        subtitle = new_subtitle

        # 依次显示第二行公式
        self.play(
            Write(second_left_a_squared),
            Write(second_left_plus1),
            Write(second_left_b_squared),
            Write(second_left_plus2),
            Write(second_left_2ab),
            run_time=1.5,
        )

        self.play(
            Write(second_equals),
            run_time=0.3,
        )

        self.play(
            Write(second_right_c_squared),
            Write(second_right_plus),
            Write(second_right_2ab),
            run_time=1.0,
        )

        second_formula = VGroup(
            second_left_a_squared,
            second_left_plus1,
            second_left_b_squared,
            second_left_plus2,
            second_left_2ab,
            second_equals,
            second_right_c_squared,
            second_right_plus,
            second_right_2ab,
        )

        self.wait()

        # ========== 两边同时减去 2ab ==========
        new_subtitle = Text("然后两边同时减去 2ab", font_size=18).to_edge(DOWN)

        self.play(
            FadeOut(subtitle),
            FadeIn(new_subtitle),
            run_time=0.5,
        )
        subtitle = new_subtitle

        self.play(
            second_left_a_squared.animate.shift(LEFT * 1),
            second_left_plus1.animate.shift(LEFT * 1),
            second_left_b_squared.animate.shift(LEFT * 1),
            second_left_plus2.animate.shift(LEFT * 1),
            second_left_2ab.animate.shift(LEFT * 1),
        )

        # 在公式两边添加 "- 2ab"
        minus_left = MathTex("-", font_size=32).next_to(
            second_left_2ab, RIGHT, buff=0.2
        )
        minus_left_2ab = MathTex("2ab", font_size=32).next_to(
            minus_left, RIGHT, buff=0.2
        )

        minus_right = MathTex("-", font_size=32).next_to(
            second_right_2ab, RIGHT, buff=0.2
        )
        minus_right_2ab = MathTex("2ab", font_size=32).next_to(
            minus_right, RIGHT, buff=0.2
        )

        self.play(
            Write(minus_left),
            Write(minus_left_2ab),
            Write(minus_right),
            Write(minus_right_2ab),
            run_time=1.0,
        )

        self.wait()

        # ========== 约掉 2ab 并展示最终公式 ==========

        # 创建删除线效果
        strikethrough_left_plus = Line(
            second_left_plus2.get_left(),
            minus_left_2ab.get_right(),
            color=RED,
            stroke_width=3,
        ).move_to(
            VGroup(
                second_left_plus2, second_left_2ab, minus_left, minus_left_2ab
            ).get_center()
        )

        strikethrough_right_plus = Line(
            second_right_plus.get_left(),
            minus_right_2ab.get_right(),
            color=RED,
            stroke_width=3,
        ).move_to(
            VGroup(
                second_right_plus, second_right_2ab, minus_right, minus_right_2ab
            ).get_center()
        )

        self.play(
            Create(strikethrough_left_plus),
            Create(strikethrough_right_plus),
            run_time=1.0,
        )

        self.wait(0.5)

        self.play(
            FadeOut(second_left_2ab),
            FadeOut(minus_left),
            FadeOut(minus_left_2ab),
            FadeOut(second_right_2ab),
            FadeOut(minus_right),
            FadeOut(minus_right_2ab),
            FadeOut(strikethrough_left_plus),
            FadeOut(strikethrough_right_plus),
            FadeOut(second_left_plus2),
            FadeOut(second_right_plus),
        )

        self.play(
            second_left_a_squared.animate.shift(RIGHT * 2.1),
            second_left_plus1.animate.shift(RIGHT * 2.1),
            second_left_b_squared.animate.shift(RIGHT * 2.1),
        )

        new_subtitle = Text("噔噔！勾股定理闪亮登场！", font_size=18).to_edge(DOWN)
        self.play(
            FadeOut(subtitle),
            FadeIn(new_subtitle),
            run_time=1,
        )
        subtitle = new_subtitle

        pythagorean_formula = VGroup(
            second_left_a_squared,
            second_left_plus1,
            second_left_b_squared,
            second_equals,
            second_right_c_squared,
        )
        
        self.play(
            FadeOut(final_formula),
            FadeOut(scale_big_square),
            FadeOut(small_square),
            FadeOut(c_squared_label),
            pythagorean_formula.animate.scale(2).move_to(ORIGIN)
        )
        
        self.play(
            Circumscribe(pythagorean_formula, run_time=2)
        )
        self.play(Flash(pythagorean_formula))
        
        new_subtitle = Text("恭喜你，只用几个三角形和一点想象力证明了勾股定理", font_size=18).to_edge(DOWN)
        self.play(
            FadeOut(subtitle),
            FadeIn(new_subtitle),
            run_time=1,
        )
        subtitle = new_subtitle

        self.wait(3)
