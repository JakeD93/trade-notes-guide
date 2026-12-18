extends Node2D

const TILE := 52
const ORIGIN := Vector2(142, 94)
const ATLAS := preload("res://sprites.png")
const INK := Color("#102936")
const FLOOR_A := Color("#244a4d")
const FLOOR_B := Color("#285155")
const WALL := Color("#39695d")
const MINT := Color("#a8e99b")
const GOLD := Color("#f3bb69")
const RED := Color("#f17d69")
const WHITE := Color("#e8f2df")
const STAGES := [
    {"walls": [[4,1,1,4],[8,3,1,4],[3,6,4,1]], "coins": [[2,3],[6,2],[10,2],[6,5],[10,6]], "traps": [[7,4],[9,6]], "exit": [11,7]},
    {"walls": [[3,2,1,5],[6,1,1,4],[9,4,1,4],[4,5,3,1]], "coins": [[2,6],[5,2],[8,3],[7,6],[11,3],[11,6]], "traps": [[5,4],[8,5],[10,2]], "exit": [11,7]},
    {"walls": [[3,1,1,4],[5,3,4,1],[7,5,1,3],[10,1,1,4],[2,6,4,1]], "coins": [[2,4],[5,2],[8,2],[11,3],[5,5],[9,6],[11,6]], "traps": [[5,4],[6,6],[9,4],[10,6]], "exit": [11,7]}
]

var level := 0
var pos := Vector2i(1, 1)
var coins: Array = []
var traps: Array = []
var walls: Array = []
var exit_pos := Vector2i(11, 7)
var lives := 3
var mode := 0
var cooldown := 0.0
var flash := 0.0
var elapsed := 0.0
var ui := CanvasLayer.new()
var next_button: Button

func _ready() -> void:
    add_child(ui)
    for item in [["Left", Vector2(300, 577), Vector2i(-1,0)], ["Up", Vector2(388, 577), Vector2i(0,-1)], ["Down", Vector2(476, 577), Vector2i(0,1)], ["Right", Vector2(564, 577), Vector2i(1,0)]]:
        var button := make_button(item[0], item[1], Vector2(82, 44))
        button.pressed.connect(step.bind(item[2]))
    var restart := make_button("Restart", Vector2(822, 22), Vector2(112, 42))
    restart.pressed.connect(restart_game)
    next_button = make_button("Continue", Vector2(405, 343), Vector2(150, 48))
    next_button.pressed.connect(advance)
    load_level()

func make_button(label: String, at: Vector2, extent: Vector2) -> Button:
    var b := Button.new()
    b.text = label
    b.position = at
    b.size = extent
    b.focus_mode = Control.FOCUS_NONE
    b.add_theme_font_size_override("font_size", 18)
    for state in ["normal", "hover", "pressed"]:
        var style := StyleBoxFlat.new()
        style.bg_color = Color("#35645a") if state == "normal" else Color("#528778")
        style.set_corner_radius_all(9)
        style.border_color = Color("#84b6a3")
        style.set_border_width_all(1)
        b.add_theme_stylebox_override(state, style)
    b.add_theme_color_override("font_color", WHITE)
    ui.add_child(b)
    return b

func load_level() -> void:
    var data: Dictionary = STAGES[level]
    pos = Vector2i(1, 1)
    walls = data.walls
    coins = data.coins.duplicate(true)
    traps = data.traps
    exit_pos = Vector2i(data.exit[0], data.exit[1])
    mode = 0
    flash = 0
    cooldown = 0
    if next_button:
        next_button.hide()
    queue_redraw()

func restart_game() -> void:
    level = 0
    lives = 3
    load_level()

func blocked(p: Vector2i) -> bool:
    if p.x <= 0 or p.x >= 12 or p.y <= 0 or p.y >= 8:
        return true
    for w in walls:
        if Rect2i(w[0], w[1], w[2], w[3]).has_point(p):
            return true
    return false

func step(d: Vector2i) -> void:
    if mode != 0 or cooldown > 0:
        return
    var target := pos + d
    if blocked(target):
        return
    cooldown = 0.12
    pos = target
    for i in range(coins.size() - 1, -1, -1):
        if Vector2i(coins[i][0], coins[i][1]) == pos:
            coins.remove_at(i)
    for t in traps:
        if Vector2i(t[0], t[1]) == pos:
            lives -= 1
            flash = 0.5
            pos = Vector2i(1, 1)
            if lives <= 0:
                mode = 2
                next_button.text = "Play again"
                next_button.show()
            queue_redraw()
            return
    if pos == exit_pos and coins.is_empty():
        mode = 3 if level == STAGES.size() - 1 else 1
        next_button.text = "Play again" if mode == 3 else "Next round"
        next_button.show()
    queue_redraw()

func advance() -> void:
    if mode == 1:
        level += 1
        load_level()
    elif mode == 2 or mode == 3:
        restart_game()

func _unhandled_input(event: InputEvent) -> void:
    if event is InputEventKey and event.pressed and not event.echo:
        if event.keycode == KEY_R:
            restart_game()
        elif event.keycode == KEY_ENTER and mode != 0:
            advance()
        else:
            var directions := {KEY_LEFT: Vector2i.LEFT, KEY_A: Vector2i.LEFT,
                KEY_RIGHT: Vector2i.RIGHT, KEY_D: Vector2i.RIGHT,
                KEY_UP: Vector2i.UP, KEY_W: Vector2i.UP,
                KEY_DOWN: Vector2i.DOWN, KEY_S: Vector2i.DOWN}
            if directions.has(event.keycode):
                step(directions[event.keycode])

func _process(delta: float) -> void:
    elapsed += delta
    cooldown = maxf(0, cooldown - delta)
    flash = maxf(0, flash - delta)
    if mode == 0:
        if Input.is_key_pressed(KEY_UP) or Input.is_key_pressed(KEY_W): step(Vector2i.UP)
        elif Input.is_key_pressed(KEY_DOWN) or Input.is_key_pressed(KEY_S): step(Vector2i.DOWN)
        elif Input.is_key_pressed(KEY_LEFT) or Input.is_key_pressed(KEY_A): step(Vector2i.LEFT)
        elif Input.is_key_pressed(KEY_RIGHT) or Input.is_key_pressed(KEY_D): step(Vector2i.RIGHT)
    queue_redraw()

func label(s: String, p: Vector2, size: int, color: Color) -> void:
    draw_string(ThemeDB.fallback_font, p, s, HORIZONTAL_ALIGNMENT_LEFT, -1, size, color)

func sprite(index: int, center: Vector2, extent: float) -> void:
    var src := Rect2((index % 4) * 256, floori(index / 4.0) * 256, 256, 256)
    draw_texture_rect_region(ATLAS, Rect2(center - Vector2.ONE * extent / 2, Vector2.ONE * extent), src)

func _draw() -> void:
    draw_rect(Rect2(0,0,960,640), INK)
    draw_rect(Rect2(16,13,928,68), Color("#1c3d48"))
    label("CANDLE VAULT", Vector2(32,42), 24, WHITE)
    label("Round %d / %d     Crystals %d     Lives %d" % [level+1, STAGES.size(), coins.size(), lives], Vector2(32,69), 16, MINT)
    for y in range(9):
        for x in range(13):
            var cell := Vector2i(x,y)
            var p := ORIGIN + Vector2(x,y) * TILE
            var rect := Rect2(p, Vector2(TILE-1,TILE-1))
            if blocked(cell):
                draw_rect(rect, WALL)
                draw_rect(Rect2(p + Vector2(3,3), Vector2(TILE-7,4)), Color("#639683"))
                draw_rect(Rect2(p + Vector2(3,TILE-7), Vector2(TILE-7,3)), Color("#284f46"))
            else:
                draw_rect(rect, FLOOR_A if (x+y)%2 == 0 else FLOOR_B)
                draw_line(p+Vector2(5,5), p+Vector2(TILE-8,5), Color("#37605a"), 1)
    for c in coins:
        sprite(15, ORIGIN + Vector2(c[0]+0.5,c[1]+0.5)*TILE + Vector2(0,sin(elapsed*3)*2), 64)
    for t in traps:
        var center := ORIGIN + Vector2(t[0]+0.5,t[1]+0.5)*TILE
        draw_circle(center, 17, Color("#793e39"))
        draw_polyline(PackedVector2Array([center+Vector2(0,-13),center+Vector2(13,0),center+Vector2(0,13),center+Vector2(-13,0),center+Vector2(0,-13)]), RED, 3)
        label("!", center+Vector2(-3,6), 17, WHITE)
    var e := ORIGIN + (Vector2(exit_pos)+Vector2.ONE*0.5)*TILE
    draw_rect(Rect2(e-Vector2(18,18),Vector2(36,36)), MINT if coins.is_empty() else Color("#98654d"))
    label("EXIT",e+Vector2(-15,5),12,INK)
    sprite(0, ORIGIN + (Vector2(pos)+Vector2.ONE*0.5)*TILE, 72)
    label("Collect crystals · Avoid traps", Vector2(20,627), 15, WHITE)
    if flash > 0:
        draw_rect(Rect2(0,0,960,640), Color(1,0.2,0.1,flash*0.22))
    if mode != 0:
        draw_rect(Rect2(0,0,960,640), Color(0.04,0.1,0.14,0.86))
        var title := "Vault cleared" if mode == 1 else ("Out of lives" if mode == 2 else "All vaults cleared!")
        label(title, Vector2(365,300), 30, MINT)
