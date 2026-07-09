def solve_supply_demand(a, b, c, d):

    if b + d == 0:
        raise ValueError("b + d cannot be zero")

    if b == 0:
        raise ValueError("b cannot be zero")

    if d == 0:
        raise ValueError("d cannot be zero")

    equilibrium_price = (a - c) / (b + d)
    equilibrium_quantity = a - b * equilibrium_price

    prices = list(range(0, 101))

    demand = [a - b * p for p in prices]
    supply = [c + d * p for p in prices]

    maximum_willingness_to_pay = a / b
    minimum_supply_price = -c / d

    consumer_surplus = (
        0.5
        * (maximum_willingness_to_pay - equilibrium_price)
        * equilibrium_quantity
    )

    producer_surplus = (
        0.5
        * (equilibrium_price - minimum_supply_price)
        * equilibrium_quantity
    )

    total_surplus = consumer_surplus + producer_surplus

    return {
        "price": round(equilibrium_price, 4),
        "quantity": round(equilibrium_quantity, 4),
        "prices": prices,
        "demand": demand,
        "supply": supply,
        "consumer_surplus": round(consumer_surplus, 4),
        "producer_surplus": round(producer_surplus, 4),
        "total_surplus": round(total_surplus, 4),
        "maximum_willingness_to_pay": round(maximum_willingness_to_pay, 4),
        "minimum_supply_price": round(minimum_supply_price, 4),
    }