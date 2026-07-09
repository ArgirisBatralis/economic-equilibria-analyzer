def solve_islm(C0, c, I0, i, G, M, P, k, h):
    if h == 0:
        raise ValueError("h cannot be zero")

    if 1 - c == 0:
        raise ValueError("1 - c cannot be zero")

    # IS: Y = C0 + cY + I0 - i*r + G
    # => r = (C0 + I0 + G - (1 - c)Y) / i

    # LM: M/P = kY - h*r
    # => r = (kY - M/P) / h

    numerator = h * (C0 + I0 + G) + i * (M / P)
    denominator = h * (1 - c) + i * k

    equilibrium_Y = numerator / denominator
    equilibrium_r = (k * equilibrium_Y - (M / P)) / h

    y_values = list(range(0, 501, 10))

    is_curve = [
        (C0 + I0 + G - (1 - c) * Y) / i
        for Y in y_values
    ]

    lm_curve = [
        (k * Y - (M / P)) / h
        for Y in y_values
    ]

    return {
        "income": round(equilibrium_Y, 4),
        "interest_rate": round(equilibrium_r, 4),
        "y_values": y_values,
        "is_curve": [round(value, 4) for value in is_curve],
        "lm_curve": [round(value, 4) for value in lm_curve],
    }