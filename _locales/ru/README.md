# Расширение Automation для MakeCode

Различные алгоритмы для систем управления и автоматизации в редакторах Microsoft MakeCode.

## Как использовать эту библиотеку?

В редакторе MakeCode нажмите на значок шестерёнки, выберите «Расширения» (Extensions), найдите `automation` и выберите этот проект.

## ПИД-регулятор (PID controller)

Пропорционально-интегрально-дифференциальное (ПИД) регулирование — классическая структура управления в автоматике.
Для настройки регулятора необходимо задать 3 коэффициента (``Kp``, ``Ki``, ``Kd``).
Доступны четыре предвыделенных экземпляра: ``pid1``–``pid4``.

Источник: [Feedback Systems, Karl Johan Åström & Richard M. Murray](https://fbsbook.org/)

* ``setGains(kp, ki, kd, b?)``: устанавливает коэффициенты ПИД-регулятора (и необязательный вес уставки ``b``).
* ``setPoint(ysp)``: задаёт целевую уставку.
* ``setControlSaturation(low, high)``: ограничивает диапазон выходного сигнала ``[low, high]`` (отключено при ``low >= high``).
* ``setDerivativeFilter(N)``: устанавливает коэффициент фильтра производной (ограничен диапазоном ``2..20``).
* ``reset()``: сбрасывает внутреннее интегральное и дифференциальное состояние (рекомендуется после изменения коэффициентов или пределов).
* ``compute(timestep, y)``: вычисляет управляющий сигнал для шага ``timestep`` (мс) и текущего состояния ``y``.

```blocks
let v = 0;
automation.pid1.setGains(1, 0.01, 0.001);
automation.pid1.setPoint(10);
automation.pid1.setControlSaturation(-100, 100);
automation.pid1.reset();
for (let i = 0; i < 10; ++i) {
    v = automation.pid1.compute(20, 5);
}
```

## Поведения (Behaviors)

Приоритетная система управления поведением роботов (вдохновлённая архитектурой подчинения Брукса).
Создайте подкласс ``automation.Behavior``, переопределите методы ``shouldRun()``, ``run()`` и при необходимости ``update(elapsed)``, а затем зарегистрируйте экземпляры в порядке приоритета (сначала самый высокий) с помощью ``automation.addBehavior(...)``.

```typescript
class ObstacleBehavior extends automation.Behavior {
    shouldRun(): boolean {
        return false; // верните true, когда поведение должно перехватить управление
    }

    run(): void {
        while (this.active) {
            // выполнение действий поведения
            pause(20);
        }
    }
}

automation.addBehavior(new ObstacleBehavior());
```

## Фильтр скользящего среднего (Moving Average Filter)

Сглаживает зашумлённые показания датчиков по скользящему окну отсчётов.
Доступны четыре предвыделенных экземпляра: ``movingAverageFilter1``–``movingAverageFilter4`` (длина окна по умолчанию — ``5``).

* ``setLength(length)``: задаёт количество отсчётов в окне и сбрасывает буфер.
* ``filter(newValue)``: добавляет отсчёт и возвращает текущее среднее значение.

```blocks
let r = 0;
automation.movingAverageFilter1.setLength(5);
for (let i = 0; i < 10; ++i) {
    r = automation.movingAverageFilter1.filter(Math.random());
}
```

## Поддерживаемые платформы

* for PXT/maker
* for PXT/adafruit
* for PXT/codal
* for PXT/ev3

## Лицензия

MIT

## Кодекс поведения

Этот проект использует [Microsoft Open Source Code of Conduct](https://opensource.microsoft.com/codeofconduct/). Подробности см. в [Code of Conduct FAQ](https://opensource.microsoft.com/codeofconduct/faq/) или по адресу [opencode@microsoft.com](mailto:opencode@microsoft.com).
